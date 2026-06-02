import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { getPayment } from '@/lib/pagamento/mercadoPagoClient'
import { env } from '@/lib/env'
import { z } from 'zod'

const paramsSchema = z.object({
  id: z.string().uuid(),
})

export const POST = withApi('admin.pagamentos.sync', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id: pagamentoId } = paramsSchema.parse(params)

  const db = supabaseAdmin()

  const { data: pagamento, error } = await db
    .from('pagamentos_presentes')
    .select('id, transacao_id, mp_payment_id, status, gateway_raw')
    .eq('id', pagamentoId)
    .single()

  if (error || !pagamento) throw errors.notFound('Pagamento não encontrado')

  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado')
  }

  // Preferir mp_payment_id (numérico) se existir, senão transacao_id
  const mpId = pagamento.mp_payment_id?.toString() ?? pagamento.transacao_id
  if (!mpId) {
    throw errors.badRequest('Pagamento sem ID do Mercado Pago')
  }

  const paymentData = await getPayment(env.MERCADO_PAGO_ACCESS_TOKEN, mpId)

  const td = paymentData.transaction_details as Record<string, unknown> | undefined
  const po = paymentData.point_of_interaction as Record<string, unknown> | undefined
  const tx = po?.transaction_data as Record<string, unknown> | undefined
  const payer = paymentData.payer as Record<string, unknown> | undefined
  const ident = payer?.identification as Record<string, unknown> | undefined

  const updates = {
    mp_payment_id: paymentData.id ? Number(paymentData.id) : null,
    status_detail: paymentData.status_detail as string | null,
    payment_method_id: paymentData.payment_method_id as string | null,
    payment_type_id: paymentData.payment_type_id as string | null,
    transaction_amount: td?.transaction_amount as number | null,
    net_received_amount: td?.net_received_amount as number | null,
    total_paid_amount: td?.total_paid_amount as number | null,
    installments: paymentData.installments as number | null,
    installment_amount: td?.installment_amount as number | null,
    date_approved: paymentData.date_approved ? new Date(paymentData.date_approved as string).toISOString() : null,
    money_release_date: paymentData.money_release_date ? new Date(paymentData.money_release_date as string).toISOString() : null,
    money_release_status: paymentData.money_release_status as string | null,
    payer_email: payer?.email as string | null,
    payer_document: ident?.number as string | null,
    payer_name: payer?.first_name
      ? `${payer.first_name} ${payer.last_name ?? ''}`.trim()
      : null,
    qr_code: tx?.qr_code as string | null,
    ticket_url: tx?.ticket_url as string | null,
    live_mode: paymentData.live_mode as boolean | null,
    gateway_raw: {
      ...(typeof pagamento.gateway_raw === 'object' && pagamento.gateway_raw !== null ? pagamento.gateway_raw : {}),
      sync_response: paymentData,
      synced_at: new Date().toISOString(),
    } as import('@/lib/db-types').Json,
  }

  const { error: updateError } = await db
    .from('pagamentos_presentes')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- `updates` monta colunas dinâmicas; o tipo gerado do Supabase não cobre o cast
    .update(updates as any)
    .eq('id', pagamentoId)

  if (updateError) throw updateError

  log.info('admin.pagamentos.sync', { pagamentoId, mpId, adminId: admin.id })

  return NextResponse.json({
    success: true,
    message: 'Pagamento sincronizado com Mercado Pago',
    changes: Object.keys(updates).filter((k) => k !== 'gateway_raw'),
  })
})
