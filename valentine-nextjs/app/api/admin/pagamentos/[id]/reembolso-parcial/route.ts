import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { executarReembolsoMp, atualizarPagamentoReembolsado } from '@/lib/pagamento/adminPagamentoActions'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({
  id: z.string().uuid(),
})

const bodySchema = z.object({
  valor: z.number().positive().optional(),
})

export const POST = withApi('admin.pagamentos.reembolso_parcial', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id: pagamentoId } = paramsSchema.parse(params)

  enforceRateLimit(`admin-refund-${admin.id}`, 10, 60_000)

  const body = bodySchema.parse(await req.json().catch(() => ({})))

  const db = supabaseAdmin()

  const { data: pagamento, error } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, transacao_id, status, valor, net_received_amount')
    .eq('id', pagamentoId)
    .single()

  if (error || !pagamento) throw errors.notFound('Pagamento não encontrado')
  if (pagamento.status !== 'aprovado') {
    throw errors.badRequest('Apenas pagamentos aprovados podem ser reembolsados')
  }

  const refundAmount = body.valor ?? pagamento.valor

  if (refundAmount > pagamento.valor) {
    throw errors.badRequest('Valor do reembolso não pode exceder o valor do pagamento')
  }
  if (refundAmount > (pagamento.net_received_amount ?? 0)) {
    throw errors.badRequest('Valor do reembolso não pode exceder o valor líquido recebido')
  }

  const { gatewayResponse } = await executarReembolsoMp(
    pagamentoId,
    pagamento.transacao_id,
    refundAmount
  )

  await atualizarPagamentoReembolsado(pagamentoId, pagamento.presente_id, gatewayResponse)

  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'reembolso_parcial',
    target_table: 'pagamentos_presentes',
    target_id: pagamentoId,
    details: { valor_reembolsado: refundAmount, gateway_response: gatewayResponse } as import('@/lib/db-types').Json,
  })

  log.info('admin.pagamentos.reembolso_parcial', {
    pagamentoId,
    valor: refundAmount,
    adminId: admin.id,
  })

  return NextResponse.json({
    success: true,
    message: `Reembolso de R$ ${refundAmount.toFixed(2)} processado`,
  })
})
