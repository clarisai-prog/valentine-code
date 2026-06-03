import 'server-only'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { SELECT_INSPECAO } from '@/lib/presente/colunasUnlock'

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
}

// Whitelist canônica (lib/presente/colunasUnlock.ts) — espelha o unlock +
// link_hash/created_at (que o report usa em meta/presenteId). NUNCA inclui
// codigo_protecao/usuario_id.
const PRESENTE_COLUMNS = SELECT_INSPECAO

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

  const [fotosRes, playlistRes, linhaTempoRes, conquistasRes, propostasRes, respostasRes] = await Promise.all([
    db.from('fotos').select('*').eq('presente_id', id).order('ordem'),
    db.from('playlist_items').select('*').eq('presente_id', id).order('ordem'),
    db.from('linha_tempo').select('*').eq('presente_id', id).order('ordem'),
    db.from('conquistas').select('*').eq('presente_id', id),
    db.from('propostas').select('*').eq('presente_id', id).maybeSingle(),
    // Espelha o unlock: a resposta da pessoa (sim/não/texto) também vive aqui.
    // Sem isto, a inspeção nunca via respostas_pergunta (divergia do contrato).
    db.from('respostas_pergunta').select('resposta').eq('presente_id', id).maybeSingle(),
  ])

  return {
    presente: presente as unknown as Record<string, unknown>,
    fotos: (fotosRes.data ?? []) as unknown as Record<string, unknown>[],
    playlist: (playlistRes.data?.[0] ?? null) as unknown as Record<string, unknown> | null,
    linha_tempo: (linhaTempoRes.data ?? []) as unknown as Record<string, unknown>[],
    conquistas: (conquistasRes.data ?? []) as unknown as Record<string, unknown>[],
    proposta: (propostasRes.data ?? null) as unknown as Record<string, unknown> | null,
    respostas_pergunta: (respostasRes.data ?? null) as unknown as Record<string, unknown> | null,
  }
}
