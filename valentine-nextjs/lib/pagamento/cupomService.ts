import 'server-only'
import { supabaseAdmin } from '@/lib/supabase/admin'

export interface Cupom {
  id: string
  codigo: string
  descricao: string | null
  tipo: 'percentual' | 'fixo'
  valor: number
  minimo_compra: number
  limite_global: number
  limite_por_usuario: number
  valido_de: string
  valido_ate: string | null
  planos_validos: string[]
  ativo: boolean
}

export interface CupomAplicado {
  cupom: Cupom
  valorOriginal: number
  valorDesconto: number
  valorFinal: number
}

/**
 * Valida e aplica um cupom a um valor de compra.
 * Usa RPC PostgreSQL (aplicar_cupom) para garantir atomicidade —
 * resolve race condition de limite_global / limite_por_usuario.
 * Retorna CupomAplicado ou null se o cupom for inválido/expirado.
 */
export async function aplicarCupom(
  codigo: string,
  valorOriginal: number,
  planoTipo: 1 | 2 | 3,
  usuarioId: string,
): Promise<CupomAplicado | null> {
  const db = supabaseAdmin()

  const { data, error } = await db.rpc('aplicar_cupom', {
    p_codigo: codigo.trim(),
    p_valor_original: valorOriginal,
    p_plano_tipo: planoTipo,
    p_usuario_id: usuarioId,
  })

  if (error || !data || data.length === 0) return null

  const row = data[0] as Record<string, unknown>

  const cupom: Cupom = {
    id: row.cupom_id as string,
    codigo: row.codigo as string,
    descricao: row.descricao as string | null,
    tipo: row.tipo as 'percentual' | 'fixo',
    valor: Number(row.valor),
    minimo_compra: Number(row.minimo_compra),
    limite_global: row.limite_global as number,
    limite_por_usuario: row.limite_por_usuario as number,
    valido_de: row.valido_de as string,
    valido_ate: row.valido_ate as string | null,
    planos_validos: row.planos_validos as string[],
    ativo: row.ativo as boolean,
  }

  return {
    cupom,
    valorOriginal,
    valorDesconto: Number(row.valor_desconto),
    valorFinal: Number(row.valor_final),
  }
}

/**
 * Registra o uso de um cupom após pagamento confirmado.
 */
export async function registrarUsoCupom(
  cupomId: string,
  usuarioId: string,
  pagamentoId: string,
  valorOriginal: number,
  valorDesconto: number,
  valorFinal: number,
): Promise<void> {
  const db = supabaseAdmin()
  const { error } = await db.from('uso_cupons').insert({
    cupom_id: cupomId,
    usuario_id: usuarioId,
    pagamento_id: pagamentoId,
    valor_original: valorOriginal,
    valor_desconto: valorDesconto,
    valor_final: valorFinal,
  })
  if (error) throw error
}
