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
 * Retorna CupomAplicado ou null se o cupom for inválido/expirado.
 */
export async function aplicarCupom(
  codigo: string,
  valorOriginal: number,
  planoTipo: 1 | 2 | 3,
  usuarioId: string,
): Promise<CupomAplicado | null> {
  const db = supabaseAdmin()

  const { data: cupom } = await db
    .from('cupons')
    .select('*')
    .eq('codigo', codigo.trim().toUpperCase())
    .eq('ativo', true)
    .single()

  if (!cupom) return null

  const now = new Date()
  const validoDe = new Date(cupom.valido_de)
  if (now < validoDe) return null

  if (cupom.valido_ate && now > new Date(cupom.valido_ate)) return null

  if (valorOriginal < Number(cupom.minimo_compra)) return null

  const planoStr = String(planoTipo)
  if (!cupom.planos_validos.includes(planoStr)) return null

  // Limite global
  if (cupom.limite_global >= 0) {
    const { count: totalUsos } = await db
      .from('uso_cupons')
      .select('*', { count: 'exact', head: true })
      .eq('cupom_id', cupom.id)
    if ((totalUsos ?? 0) >= cupom.limite_global) return null
  }

  // Limite por usuário
  if (cupom.limite_por_usuario >= 0) {
    const { count: usosUsuario } = await db
      .from('uso_cupons')
      .select('*', { count: 'exact', head: true })
      .eq('cupom_id', cupom.id)
      .eq('usuario_id', usuarioId)
    if ((usosUsuario ?? 0) >= cupom.limite_por_usuario) return null
  }

  // Calcular desconto
  const valor = Number(cupom.valor)
  let valorDesconto = 0
  if (cupom.tipo === 'percentual') {
    valorDesconto = Math.min((valorOriginal * valor) / 100, valorOriginal)
  } else {
    valorDesconto = Math.min(valor, valorOriginal)
  }

  const valorFinal = Math.max(0, valorOriginal - valorDesconto)

  return {
    cupom: cupom as unknown as Cupom,
    valorOriginal,
    valorDesconto,
    valorFinal,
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
