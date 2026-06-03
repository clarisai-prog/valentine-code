import 'server-only'
import { randomInt } from 'crypto'
import { supabaseAdmin } from '../supabase/admin'
import type { Database } from '../db-types'

type PresenteRow = Database['public']['Tables']['presentes']['Row']
type PresenteInsert = Database['public']['Tables']['presentes']['Insert']
type PagamentoInsert = Database['public']['Tables']['pagamentos_presentes']['Insert']

export type { PresenteRow }

export type PresenteWithRelations = PresenteRow & {
  fotos: Database['public']['Tables']['fotos']['Row'][]
  playlist_items: Database['public']['Tables']['playlist_items']['Row'][]
  linha_tempo: Database['public']['Tables']['linha_tempo']['Row'][]
  conquistas: Database['public']['Tables']['conquistas']['Row'][]
  propostas: Database['public']['Tables']['propostas']['Row'] | null
  respostas_pergunta: Database['public']['Tables']['respostas_pergunta']['Row'] | null
  mensagens_finais: Database['public']['Tables']['mensagens_finais']['Row'] | null
}

// Plano → validade em meses
const PLANO_MESES: Record<number, number> = { 1: 3, 2: 6, 3: 12 }

export { PLANO_PRECOS, JOGO_PRECOS } from '../presente/presenteConfig'

export function calcularExpiracao(planoTipo: 1 | 2 | 3): Date {
  const meses = PLANO_MESES[planoTipo] ?? 3
  const d = new Date()
  d.setMonth(d.getMonth() + meses)
  return d
}

// Gera código alfanumérico tipo "AMOR2024" (8 chars)
export function gerarCodigoProtecao(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 8 }, () => chars[randomInt(chars.length)]).join('')
}

// Gera link_hash curto (12 chars URL-safe)
export function gerarLinkHash(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 12 }, () => chars[randomInt(chars.length)]).join('')
}

// ─── CRUD ────────────────────────────────────────────────────────────────────

export async function createPresente(data: PresenteInsert): Promise<PresenteRow> {
  // link_hash + codigo_protecao nascem AQUI: todo presente já vem com link.
  // A ativação (pagamento/aprovação/admin) só faz flip de status_ativo — o
  // conteúdo segue protegido, pois o unlock recusa presente inativo.
  const insertData: PresenteInsert = {
    ...data,
    link_hash: data.link_hash ?? gerarLinkHash(),
    codigo_protecao: data.codigo_protecao ?? gerarCodigoProtecao(),
  }
  const { data: row, error } = await supabaseAdmin()
    .from('presentes')
    .insert(insertData)
    .select()
    .single()
  if (error) throw error
  return row
}

export async function getPresenteById(id: string): Promise<PresenteRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('presentes')
    .select('*')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function getPresenteByHash(hash: string): Promise<PresenteRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('presentes')
    .select('*')
    .eq('link_hash', hash)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function getPresentesByUsuario(usuarioId: string): Promise<PresenteRow[]> {
  const { data, error } = await supabaseAdmin()
    .from('presentes')
    .select('*')
    .eq('usuario_id', usuarioId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function updatePresente(
  id: string,
  patch: Database['public']['Tables']['presentes']['Update']
): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('presentes')
    .update(patch)
    .eq('id', id)
  if (error) throw error
}

export async function getPresenteByHashWithRelations(
  hash: string
): Promise<PresenteWithRelations | null> {
  const result = await supabaseAdmin()
    .from('presentes')
    .select(
      '*, fotos(*), playlist_items(*), linha_tempo(*), conquistas(*), propostas(*), respostas_pergunta(*), mensagens_finais(*)'
    )
    .eq('link_hash', hash)
    .maybeSingle()
  if (result.error) throw result.error
  return (result.data as PresenteWithRelations | null) ?? null
}

export async function listPresentesForOwner(usuarioId: string): Promise<
  Array<{
    id: string
    link_hash: string
    nome_criador: string
    nome_destinatario: string
    config_universo: PresenteRow['config_universo']
    status_ativo: boolean
    created_at: string
  }>
> {
  const result = await supabaseAdmin()
    .from('presentes')
    .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
    .eq('usuario_id', usuarioId)
    .order('created_at', { ascending: false })
  if (result.error) throw result.error
  return (result.data ?? []) as Array<{
    id: string
    link_hash: string
    nome_criador: string
    nome_destinatario: string
    config_universo: PresenteRow['config_universo']
    status_ativo: boolean
    created_at: string
  }>
}

export async function deletePresenteById(
  id: string,
  usuarioId: string
): Promise<void> {
  const result = await supabaseAdmin()
    .from('presentes')
    .delete()
    .match({ id, usuario_id: usuarioId })
    .select('id')
  if (result.error) throw result.error
  if (!result.data || result.data.length === 0) {
    // Não havia presente pertencente a esse usuário — silencioso (idempotente).
    return
  }
}

// Ativa o presente após pagamento confirmado
export async function activatePresente(
  presenteId: string,
  planoTipo: 1 | 2 | 3
): Promise<{ codigoProtecao: string; linkHash: string; expiraEm: Date }> {
  const codigo = gerarCodigoProtecao()
  const hash = gerarLinkHash()
  const expiraEm = calcularExpiracao(planoTipo)

  const { error } = await supabaseAdmin()
    .from('presentes')
    .update({
      status_ativo: true,
      codigo_protecao: codigo,
      link_hash: hash,
      expira_em: expiraEm.toISOString(),
      plano_tipo: planoTipo,
    })
    .eq('id', presenteId)
  if (error) throw error

  return { codigoProtecao: codigo, linkHash: hash, expiraEm }
}

// ─── Pagamentos ───────────────────────────────────────────────────────────────

export async function createPagamentoPendente(data: PagamentoInsert) {
  const { data: row, error } = await supabaseAdmin()
    .from('pagamentos_presentes')
    .insert(data)
    .select()
    .single()
  if (error) throw error
  return row
}

export async function getPagamentoByTransacao(transacaoId: string) {
  const { data, error } = await supabaseAdmin()
    .from('pagamentos_presentes')
    .select('*')
    .eq('transacao_id', transacaoId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function updatePagamentoStatus(
  transacaoId: string,
  status: 'pendente' | 'aprovado' | 'falhou'
): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('pagamentos_presentes')
    .update({ status })
    .eq('transacao_id', transacaoId)
  if (error) throw error
}
