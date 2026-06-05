import 'server-only'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { buildRecursosPayload, type PlanoRecursos } from '@/lib/presente/planosService'

/**
 * Payload cru de um presente no MESMO shape que /api/presente/unlock devolve
 * (safePresente whitelisted + arrays/objetos auxiliares). É o que
 * `normalizePresente` espera receber.
 */
export interface RawPresentePayload {
  presente: Record<string, unknown>
  fotos: Record<string, unknown>[]
  /** unlock devolve OBJETO único (playlistRes.data?.[0]) ou null — não array */
  playlist: Record<string, unknown> | null
  linha_tempo: Record<string, unknown>[]
  conquistas: Record<string, unknown>[]
  proposta: Record<string, unknown> | null
  respostas_pergunta: Record<string, unknown> | null
  /** F1.5 — gating data-driven por plano (matriz + recursos comprados). */
  recursos: { matriz: PlanoRecursos; comprados: string[] }
}

// Espelha o select de app/api/presente/unlock/route.ts + link_hash/created_at
// (que o report usa em meta/presenteId). NUNCA inclui codigo_protecao/usuario_id.
const PRESENTE_COLUMNS = `
  id,
  link_hash,
  created_at,
  nome_destinatario,
  nome_criador,
  status_ativo,
  primeiro_acesso_em,
  config_universo,
  textos_abertos,
  metadados_casal,
  como_conheceram,
  cidade_encontro,
  addon_momento_final,
  momento_final_pergunta,
  momento_final_label_sim,
  momento_final_label_nao,
  addon_ceu_estelar,
  signo_criador,
  modulos_ativos,
  destino_resultado,
  carta_texto,
  carta_abertura_texto,
  carta_abertura_assinatura,
  carta_final_texto,
  carta_final_assinatura,
  plano_tipo,
  data_entrega,
  marco_zero_data,
  signo_destinatario,
  mapa_estrelas_url,
  progresso_jogo,
  addon_jogo
` as const

/**
 * Carrega o payload cru de um presente por id, fora do fluxo de desbloqueio
 * (inspeção admin / revisão do criador), para alimentar `normalizePresente`.
 *
 * Escopo de serviço (`supabaseAdmin`, bypassa RLS) — a AUTORIZAÇÃO é do
 * chamador: o admin é gated pelo `app/admin/layout.tsx`; a tela do criador (F4)
 * deverá validar posse antes de chamar. A whitelist de colunas espelha o
 * unlock, então nenhum segredo (`codigo_protecao`/`usuario_id`) trafega.
 */
export async function loadPresenteRaw(id: string): Promise<RawPresentePayload | null> {
  const db = supabaseAdmin()

  const { data: presente } = await db
    .from('presentes')
    .select(PRESENTE_COLUMNS)
    .eq('id', id)
    .maybeSingle()

  if (!presente) return null

  const [fotosRes, playlistRes, linhaTempoRes, conquistasRes, propostasRes] = await Promise.all([
    db.from('fotos').select('*').eq('presente_id', id).order('ordem'),
    db.from('playlist_items').select('*').eq('presente_id', id).order('ordem'),
    db.from('linha_tempo').select('*').eq('presente_id', id).order('ordem'),
    db.from('conquistas').select('*').eq('presente_id', id),
    db.from('propostas').select('*').eq('presente_id', id).maybeSingle(),
  ])

  const p = presente as unknown as Record<string, unknown>
  const recursos = await buildRecursosPayload({
    id: String(p.id),
    plano_tipo: p.plano_tipo as number | null,
    addon_jogo: p.addon_jogo as boolean | null,
    addon_ceu_estelar: p.addon_ceu_estelar as boolean | null,
    addon_momento_final: p.addon_momento_final as boolean | null,
  })

  return {
    presente: p,
    fotos: (fotosRes.data ?? []) as unknown as Record<string, unknown>[],
    playlist: (playlistRes.data?.[0] ?? null) as unknown as Record<string, unknown> | null,
    linha_tempo: (linhaTempoRes.data ?? []) as unknown as Record<string, unknown>[],
    conquistas: (conquistasRes.data ?? []) as unknown as Record<string, unknown>[],
    proposta: (propostasRes.data ?? null) as unknown as Record<string, unknown> | null,
    respostas_pergunta: null,
    recursos,
  }
}
