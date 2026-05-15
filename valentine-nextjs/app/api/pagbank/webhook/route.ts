import { NextRequest, NextResponse } from 'next/server'
import { getOrder, getSubscription, isOrderPaid } from '@/lib/pagbank'
import { logger } from '@/lib/logger'
import {
  activateSubscriptionByOrderId,
  updateSubscriptionByPagBankId,
} from '@/lib/subscriptionRepository'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const log = logger.child({ route: 'pagbank/webhook' })

// PagBank envia notificações de dois tipos:
//   • Pedido (order): CHARGE_PAID, CHARGE_DECLINED, etc.
//   • Assinatura (subscription): SUBSCRIPTION_ACTIVATED, SUSPENDED, etc.
//
// O payload inclui o ID do recurso. Consultamos o PagBank para confirmar
// o status antes de atualizar o banco — evita aceitar notificações falsas.

interface PagBankNotification {
  id: string
  reference_id?: string
  type?: string                         // 'ORDER' | 'SUBSCRIPTION'
  notification_token?: string           // legado; ignorado
  charges?: Array<{ id: string; status: string }>
  status?: string                       // para subscriptions
}

export async function POST(req: NextRequest) {
  let body: PagBankNotification
  try {
    body = (await req.json()) as PagBankNotification
  } catch {
    return NextResponse.json({ error: 'Payload inválido' }, { status: 400 })
  }

  const resourceId = body.id
  if (!resourceId) {
    return NextResponse.json({ error: 'ID ausente' }, { status: 400 })
  }

  log.info('webhook_received', { id: resourceId, type: body.type })

  try {
    // Determina se é pedido ou assinatura pelo prefixo do ID
    if (resourceId.startsWith('ORDE_') || body.type === 'ORDER') {
      await handleOrderNotification(resourceId)
    } else if (resourceId.startsWith('SUBS_') || body.type === 'SUBSCRIPTION') {
      await handleSubscriptionNotification(resourceId)
    } else {
      log.info('webhook_unhandled', { id: resourceId, type: body.type })
    }
  } catch (err) {
    log.error('webhook_handler_failed', { id: resourceId, err: (err as Error).message })
    // Retorna 500 → PagBank re-entrega o evento
    return NextResponse.json({ error: 'Falha ao processar' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}

async function handleOrderNotification(orderId: string): Promise<void> {
  const order = await getOrder(orderId)
  const paid = isOrderPaid(order)

  if (paid) {
    const chargeId = order.charges.find((c) => c.status === 'PAID')?.id ?? null
    // Calcular period_end: para gift, validade de 1 ano a partir de hoje
    const periodEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    await activateSubscriptionByOrderId(orderId, {
      pagbank_charge_id: chargeId ?? undefined,
      current_period_end: periodEnd,
    })
    log.info('order_activated', { orderId, chargeId })
  }
}

async function handleSubscriptionNotification(subscriptionId: string): Promise<void> {
  const sub = await getSubscription(subscriptionId)

  const statusMap: Record<string, 'active' | 'canceled' | 'paused' | 'past_due'> = {
    ACTIVE: 'active',
    CANCELED: 'canceled',
    SUSPENDED: 'paused',
    TRIAL: 'active',
  }

  const status = statusMap[sub.status]
  if (!status) {
    log.info('subscription_status_unhandled', { subscriptionId, status: sub.status })
    return
  }

  await updateSubscriptionByPagBankId(subscriptionId, status, {
    current_period_end: sub.next_invoice_at ?? null,
  })
  log.info('subscription_synced', { subscriptionId, status })
}
