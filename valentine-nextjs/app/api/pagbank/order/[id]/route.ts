import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { errors } from '@/lib/errors'
import { getOrder, isOrderPaid } from '@/lib/pagbank'
import { getSubscriptionByOrderId } from '@/lib/subscriptionRepository'

export const runtime = 'nodejs'

// GET /api/pagbank/order/[id] — polling de status do pedido Pix
export const GET = withApi<{ id: string }>(
  'pagbank/order/[id]',
  async (_req: NextRequest, ctx) => {
    const user = await requireUser()
    const orderId = ctx.params.id

    // Confirma que o pedido pertence ao usuário autenticado
    const sub = await getSubscriptionByOrderId(orderId)
    if (!sub || sub.user_id !== user.id) throw errors.notFound('Pedido não encontrado')

    const order = await getOrder(orderId)
    const paid = isOrderPaid(order)

    const charge = order.charges[0]
    return jsonOk({
      orderId: order.id,
      status: charge?.status ?? 'WAITING',
      paid,
      subscriptionStatus: sub.status,
    })
  }
)
