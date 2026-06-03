import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { env } from '@/lib/env'
import { perfilParaPrompt } from '@/lib/presente/perfilCasal'

export const runtime = 'nodejs'

const log = logger.child({ route: 'gerar-linha-do-tempo' })

const BodySchema = z.object({
  presenteId: z.string().uuid(),
})

// 4 = piso estético do template · 12 = teto atual (≈ controle p/ futuros tiers pagos)
const MIN_MARCOS = 4
const MAX_MARCOS = 12

/** Extrai o array JSON de uma resposta de LLM (que pode vir com fences/prosa). */
function extractJsonArray(text: string): string {
  const start = text.indexOf('[')
  const end = text.lastIndexOf(']')
  if (start === -1 || end === -1 || end <= start) return text
  return text.slice(start, end + 1)
}

export const POST = withApi('gerar-linha-do-tempo', async (req: NextRequest) => {
  const user = await requireUser()
  enforceRateLimit(`gerar-linha-do-tempo:${user.id}`, 3, 60 * 1000)
  const { presenteId } = BodySchema.parse(await req.json())

  const presente = await getPresenteById(presenteId)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  // Não sobrescreve: o rascunho é gerado UMA vez; edições do criador prevalecem.
  const { count } = await supabaseAdmin()
    .from('linha_tempo')
    .select('id', { count: 'exact', head: true })
    .eq('presente_id', presenteId)
  if ((count ?? 0) > 0) {
    return jsonOk({ gerado: false, reason: 'ja_existe' })
  }

  // Insumo: o wizard grava como_conheceram na coluna flat; jsonb é fallback (legado).
  const textos = (presente.textos_abertos as Record<string, unknown>) ?? {}
  const comoConheceram = String(presente.como_conheceram ?? textos?.como_conheceram ?? '')
  const momentoMarcante = String(textos?.momento_marcante ?? '')

  if (!comoConheceram) {
    log.info('linha_do_tempo_skip', { presenteId, reason: 'no_text' })
    return jsonOk({ gerado: false })
  }

  const apiKey = process.env.OLLAMA_API_KEY
  if (!apiKey) {
    log.info('linha_do_tempo_skip', { presenteId, reason: 'no_ollama_key' })
    return jsonOk({ gerado: false })
  }

  const perfil = perfilParaPrompt(presente.metadados_casal)
  const prompt = `Com base na história do casal abaixo, crie entre ${MIN_MARCOS} e ${MAX_MARCOS} marcos para uma linha do tempo do relacionamento.
Nome do criador: ${presente.nome_criador}
Nome do destinatário: ${presente.nome_destinatario}
Data de início: ${presente.marco_zero_data ?? 'não informado'}
Como se conheceram: ${comoConheceram}
${momentoMarcante ? `Momento marcante: ${momentoMarcante}` : ''}
${perfil.join('\n')}

Retorne APENAS um JSON válido (sem markdown, sem explicações) com esta estrutura:
[
  { "data_marco": "Mês AAAA", "titulo_evento": "Texto curto (máx 60 chars)", "icone": "emoji único" }
]
Crie entre ${MIN_MARCOS} e ${MAX_MARCOS} marcos cronológicos plausíveis baseados no texto, distribuídos do início até hoje. Sempre pelo menos ${MIN_MARCOS}.`

  const model = process.env.OLLAMA_MODEL ?? 'gemma3:27b'

  let marcos: Array<{ data_marco?: string; titulo_evento?: string; icone?: string }> = []
  try {
    const res = await fetch(env.OLLAMA_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], stream: false }),
      signal: AbortSignal.timeout(30_000),
    })
    if (!res.ok) {
      log.error('linha_do_tempo_ollama_err', { status: res.status })
      return jsonOk({ gerado: false })
    }
    const data = await res.json()
    const text = (data.message?.content as string | undefined) ?? ''
    marcos = JSON.parse(extractJsonArray(text))
  } catch (err) {
    log.error('linha_do_tempo_parse_err', { err: (err as Error).message })
    return jsonOk({ gerado: false })
  }

  if (!Array.isArray(marcos) || marcos.length === 0) {
    return jsonOk({ gerado: false })
  }

  const rows = marcos.slice(0, MAX_MARCOS).map((m, i) => ({
    presente_id: presenteId,
    data_marco: m.data_marco ?? '',
    titulo_evento: m.titulo_evento ?? '',
    icone: m.icone ?? null,
    ordem: i,
  }))

  const { error: delErr } = await supabaseAdmin()
    .from('linha_tempo')
    .delete()
    .eq('presente_id', presenteId)
  if (delErr) {
    log.error('linha_do_tempo_delete_err', { presenteId, err: delErr.message })
    return jsonOk({ gerado: false })
  }

  const { error: insErr, count: insCount } = await supabaseAdmin()
    .from('linha_tempo')
    .insert(rows, { count: 'exact' })
  if (insErr) {
    // Antes este erro era engolido e logávamos sucesso mesmo sem persistir.
    log.error('linha_do_tempo_insert_err', { presenteId, err: insErr.message })
    return jsonOk({ gerado: false })
  }

  const inseridos = insCount ?? rows.length
  log.info('linha_do_tempo_gerada', { presenteId, count: inseridos, provider: 'ollama' })
  return jsonOk({ gerado: true, count: inseridos })
})
