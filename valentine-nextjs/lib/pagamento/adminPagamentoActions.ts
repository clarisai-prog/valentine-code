import { supabaseAdmin } from '../supabase/admin'
import { env } from '../env'
import { getOrder, cancelPayment, refundPayment } from './mercadoPagoClient'
import { errors } from '../errors'

export async function executarCancelamentoMp(pagamentoId: string, transacaoId: string | null) {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN || !transacaoId) {
    return { gatewayResponse: null, success: true }
  }

  const order = await getOrder(env.MERCADO_PAGO_ACCESS_TOKEN, transacaoId)
  const payments = order.transactions?.payments ?? []
  const payment = payments.find((p) => p.status === 'pending' || p.status === 'in_process')

  if (!payment?.id) {
    return { gatewayResponse: null, success: true, warning: 'Nenhum payment pendente encontrado' }
  }

  const gatewayResponse = await cancelPayment(env.MERCADO_PAGO_ACCESS_TOKEN, payment.id)
  return { gatewayResponse, success: true }
}

export async function executarReembolsoMp(pagamentoId: string, transacaoId: string | null, valor: number) {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN || !transacaoId) {
    return { gatewayResponse: null, success: true }
  }

  const order = await getOrder(env.MERCADO_PAGO_ACCESS_TOKEN, transacaoId)
  const payments = order.transactions?.payments ?? []
  const payment = payments.find((p) => p.status === 'approved')

  if (!payment?.id) {
    throw errors.badRequest('Nenhum payment aprovado encontrado para reembolso')
  }

  const gatewayResponse = await refundPayment(env.MERCADO_PAGO_ACCESS_TOKEN, payment.id, valor)
  return { gatewayResponse, success: true }
}

export async function atualizarPagamentoCancelado(pagamentoId: string, gatewayResponse: Record<string, unknown> | null) {
  const db = supabaseAdmin()

  const { data: pagamento } = await db
    .from('pagamentos_presentes')
    .select('gateway_raw')
    .eq('id', pagamentoId)
    .single()

  const updatedGatewayRaw = gatewayResponse
    ? { ...(typeof pagamento?.gateway_raw === 'object' && pagamento.gateway_raw !== null ? pagamento.gateway_raw : {}), cancel_response: gatewayResponse }
    : pagamento?.gateway_raw

  const { error } = await db
    .from('pagamentos_presentes')
    .update({ status: 'falhou', gateway_raw: updatedGatewayRaw as import('../db-types').Json })
    .eq('id', pagamentoId)

  if (error) throw error
}

export async function atualizarPagamentoReembolsado(pagamentoId: string, presenteId: string, gatewayResponse: Record<string, unknown> | null) {
  const db = supabaseAdmin()

  const { data: pagamento } = await db
    .from('pagamentos_presentes')
    .select('gateway_raw')
    .eq('id', pagamentoId)
    .single()

  const updatedGatewayRaw = gatewayResponse
    ? { ...(typeof pagamento?.gateway_raw === 'object' && pagamento.gateway_raw !== null ? pagamento.gateway_raw : {}), refund_response: gatewayResponse }
    : pagamento?.gateway_raw

  const { error: pagamentoError } = await db
    .from('pagamentos_presentes')
    .update({ status: 'falhou', gateway_raw: updatedGatewayRaw as import('../db-types').Json })
    .eq('id', pagamentoId)

  if (pagamentoError) throw pagamentoError

  const { error: presenteError } = await db
    .from('presentes')
    .update({ status_ativo: false, status_pagamento: 'reembolsado' })
    .eq('id', presenteId)

  if (presenteError) throw presenteError
}
