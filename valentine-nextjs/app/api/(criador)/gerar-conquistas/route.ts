import { z } from 'zod'
import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

export const runtime = 'nodejs'

const log = logger.child({ route: 'gerar-conquistas' })

const BodySchema = z.object({
  presenteId: z.string().uuid(),
})

export const POST = withApi('gerar-conquistas', async (req: NextRequest) => {
  const user = await requireUser()
  enforceRateLimit(`gerar-conquistas:${user.id}`, 3, 60 * 1000)
  const { presenteId } = BodySchema.parse(await req.json())

  const presente = await getPresenteById(presenteId)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const textos = presente.textos_abertos as Record<string, unknown>
  const comoConheceram = String(textos?.como_conheceram ?? '')

  if (!comoConheceram) {
    log.info('conquistas_skip', { presenteId, reason: 'no_text' })
    return jsonOk({ gerado: false })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY não configurado')

  const client = new Anthropic({ apiKey })

  const prompt = `Com base na história do casal abaixo, crie 5 "conquistas" divertidas e personalizadas.
Nome do criador: ${presente.nome_criador}
Nome do destinatário: ${presente.nome_destinatario}
Marco zero: ${presente.marco_zero_data ?? 'não informado'}
História: ${comoConheceram}

As conquistas devem ser no estilo de achievements de jogos — títulos curtos e especiais para esse casal específico.

Retorne APENAS um JSON válido (sem markdown):
[
  { "titulo_conquista": "Título da conquista (máx 50 chars)", "emoji": "emoji único" },
  ...
]
Crie exatamente 5 conquistas personalizadas.`

  let conquistas: Array<{ titulo_conquista: string; emoji?: string }> = []

  try {
    const msg = await client.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 350,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = msg.content
      .filter((b) => b.type === 'text')
      .map((b) => (b as { type: 'text'; text: string }).text)
      .join('')

    conquistas = JSON.parse(text)
  } catch (err) {
    log.error('conquistas_parse_err', { err: (err as Error).message })
    return jsonOk({ gerado: false })
  }

  if (!Array.isArray(conquistas) || conquistas.length === 0) {
    return jsonOk({ gerado: false })
  }

  await supabaseAdmin()
    .from('conquistas')
    .delete()
    .eq('presente_id', presenteId)

  const rows = conquistas.slice(0, 5).map((c) => ({
    presente_id: presenteId,
    titulo_conquista: c.titulo_conquista ?? '',
    icone_url: c.emoji ?? '🏆',
    is_personalizada: true,
  }))

  await supabaseAdmin().from('conquistas').insert(rows)

  log.info('conquistas_geradas', { presenteId, count: rows.length })

  return jsonOk({ gerado: true, count: rows.length })
})
