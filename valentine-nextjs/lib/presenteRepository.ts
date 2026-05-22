import 'server-only'
import { supabaseAdmin } from './supabase/admin'
import type { Database } from './db-types'

type PresenteRow = Database['public']['Tables']['presentes']['Row']
type PresenteInsert = Database['public']['Tables']['presentes']['Insert']
type PagamentoInsert = Database['public']['Tables']['pagamentos_presentes']['Insert']

export type { PresenteRow }

// Plano → validade em meses
const PLANO_MESES: Record<number, number> = { 1: 3, 2: 6, 3: 12 }

export { PLANO_PRECOS, JOGO_PRECOS } from './presenteConfig'

export function calcularExpiracao(planoTipo: 1 | 2 | 3): Date {
  const meses = PLANO_MESES[planoTipo] ?? 3
  const d = new Date()
  d.setMonth(d.getMonth() + meses)
  return d
}

// Gera código alfanumérico tipo "AMOR2024" (8 chars)
export function gerarCodigoProtecao(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

// Gera link_hash curto (12 chars URL-safe)
export function gerarLinkHash(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

// ─── CRUD ────────────────────────────────────────────────────────────────────

export async function createPresente(data: PresenteInsert): Promise<PresenteRow> {
  const { data: row, error } = await supabaseAdmin()
    .from('presentes')
    .insert(data)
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
