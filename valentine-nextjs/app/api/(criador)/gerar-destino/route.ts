import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById, updatePresente } from '@/lib/repositories/presenteRepository'
import { errors } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { env } from '@/lib/env'
import { compatibilidade, ELEMENTO_LABEL } from '@/lib/astro/compatibilidade'
import { getPlanoRecursos, getPresenteAddons, recursoAtivo } from '@/lib/presente/planosService'
import type { Json } from '@/lib/db-types'

export const runtime = 'nodejs'

const log = logger.child({ route: 'gerar-destino' })
const BodySchema = z.object({ presenteId: z.string().uuid() })

function leituraFallback(signoA: string, signoB: string): string {
  return `${signoA} e ${signoB} se encontram numa sintonia rara: onde um traz intensidade, o outro traz equilíbrio. Juntos, viram algo maior que a soma das partes — um par escrito nas estrelas.`
}

export const POST = withApi('gerar-destino', async (req: NextRequest) => {
  const user = await requireUser()
  enforceRateLimit(`gerar-destino:${user.id}`, 3, 60 * 1000)
  const { presenteId } = BodySchema.parse(await req.json())

  const presente = await getPresenteById(presenteId)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  // Materializado: não regenera/sobrescreve sem pedir.
  if (presente.destino_resultado) return jsonOk({ gerado: false, reason: 'ja_existe' })

  // Gate (data-driven): recurso 'conexao' ativo no plano (incluído OU upsell comprado)
  // E módulo ligado (default on) E os 2 signos materializados.
  const modulos = (presente.modulos_ativos as Record<string, unknown> | null) ?? {}
  const plano = (presente.plano_tipo ?? 1) as number
  const signoCri = presente.signo_criador
  const signoDest = presente.signo_destinatario
  const modoConexao = (await getPlanoRecursos(plano)).conexao
  const conexaoLigada = recursoAtivo(modoConexao, (await getPresenteAddons(presenteId)).has('conexao'))
  if (!conexaoLigada || modulos.modo_destino === false || !signoCri || !signoDest) {
    return jsonOk({ gerado: false, reason: 'gate' })
  }

  const { score, elementoCriador, elementoDestinatario } = compatibilidade(signoCri, signoDest)

  // Leitura: IA (Ollama) sempre positiva; fallback curado se sem chave/erro.
  let leitura = leituraFallback(signoCri, signoDest)
  const apiKey = process.env.OLLAMA_API_KEY
  if (apiKey) {
    const universo =
      ((presente.config_universo as Record<string, unknown> | null)?.universo_principal as string) ?? 'romântico'
    const prompt = `Escreva uma leitura curta (máximo 60 palavras), calorosa e SEMPRE positiva, sobre a compatibilidade deste casal pelos signos. NÃO mencione números, percentuais nem nada negativo.
Criador: ${presente.nome_criador} — signo ${signoCri}${elementoCriador ? ` (elemento ${ELEMENTO_LABEL[elementoCriador]})` : ''}
Destinatário: ${presente.nome_destinatario} — signo ${signoDest}${elementoDestinatario ? ` (elemento ${ELEMENTO_LABEL[elementoDestinatario]})` : ''}
Tom do universo: ${universo}.
Escreva só o texto da leitura, em português brasileiro, romântico e afirmativo.`
    try {
      const res = await fetch(env.OLLAMA_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL ?? 'gemma3:27b',
          messages: [{ role: 'user', content: prompt }],
          stream: false,
        }),
        signal: AbortSignal.timeout(30_000),
      })
      if (res.ok) {
        const data = await res.json()
        const txt = (data.message?.content as string | undefined)?.trim()
        if (txt) leitura = txt
      }
    } catch {
      /* mantém fallback curado */
    }
  }

  const resultado = { score, leitura, geradoEm: new Date().toISOString() }
  await updatePresente(presenteId, { destino_resultado: resultado as unknown as Json })

  log.info('destino_gerado', { presenteId, score, provider: apiKey ? 'ollama' : 'fallback' })
  return jsonOk({ gerado: true, score })
})
