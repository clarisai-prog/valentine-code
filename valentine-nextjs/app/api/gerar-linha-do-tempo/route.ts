import { z } from 'zod'
import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { getPresenteById } from '@/lib/presente/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

const log = logger.child({ route: 'gerar-linha-do-tempo' })

const BodySchema = z.object({
  presenteId: z.string().uuid(),
})

export const POST = withApi('gerar-linha-do-tempo', async (req: NextRequest) => {
  const { presenteId } = BodySchema.parse(await req.json())

  const presente = await getPresenteById(presenteId)
  if (!presente) throw errors.notFound('Presente não encontrado')

  const textos = presente.textos_abertos as Record<string, unknown>
  const comoConheceram = String(textos?.como_conheceram ?? '')
  const momentoMarcante = String(textos?.momento_marcante ?? '')

  if (!comoConheceram) {
    log.info('linha_do_tempo_skip', { presenteId, reason: 'no_text' })
    return jsonOk({ gerado: false })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY não configurado')

  const client = new Anthropic({ apiKey })

  const prompt = `Com base na história do casal abaixo, crie 4 marcos para uma linha do tempo.
Nome do criador: ${presente.nome_criador}
Nome do destinatário: ${presente.nome_destinatario}
Data de início: ${presente.marco_zero_data ?? 'não informado'}
Como se conheceram: ${comoConheceram}
${momentoMarcante ? `Momento marcante: ${momentoMarcante}` : ''}

Retorne APENAS um JSON válido (sem markdown, sem explicações) com esta estrutura:
[
  { "data_marco": "Mês AAAA", "titulo_evento": "Texto curto (máx 60 chars)", "icone": "emoji único" },
  ...
]
Crie exatamente 4 marcos cronológicos plausíveis baseados no texto.`

  let marcos: Array<{ data_marco: string; titulo_evento: string; icone?: string }> = []

  try {
    const msg = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 400,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = msg.content
      .filter((b) => b.type === 'text')
      .map((b) => (b as { type: 'text'; text: string }).text)
      .join('')

    marcos = JSON.parse(text)
  } catch (err) {
    log.error('linha_do_tempo_parse_err', { err: (err as Error).message })
    return jsonOk({ gerado: false })
  }

  if (!Array.isArray(marcos) || marcos.length === 0) {
    return jsonOk({ gerado: false })
  }

  await supabaseAdmin()
    .from('linha_tempo')
    .delete()
    .eq('presente_id', presenteId)

  const rows = marcos.slice(0, 6).map((m, i) => ({
    presente_id: presenteId,
    data_marco: m.data_marco ?? '',
    titulo_evento: m.titulo_evento ?? '',
    icone: m.icone ?? null,
    ordem: i,
  }))

  await supabaseAdmin().from('linha_tempo').insert(rows)

  log.info('linha_do_tempo_gerada', { presenteId, count: rows.length })

  return jsonOk({ gerado: true, count: rows.length })
})
