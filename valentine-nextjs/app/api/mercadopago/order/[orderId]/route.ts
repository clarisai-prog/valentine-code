import { withApi, jsonOk } from '@/lib/apiHandler'
import { getOrder, MercadoPagoError } from '@/lib/pagamento/mercadoPagoClient'
import { env } from '@/lib/env'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

export const GET = withApi('mercadopago.order.get', async (req, { log }) => {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado')
  }

  // Extrair orderId da URL
  const url = new URL(req.url)
  const segments = url.pathname.split('/')
  const orderId = segments[segments.length - 1]

  if (!orderId || !orderId.startsWith('ord_')) {
    throw errors.badRequest('orderId inválido')
  }

  try {
    const order = await getOrder(env.MERCADO_PAGO_ACCESS_TOKEN, orderId)

    const firstPayment = order.transactions?.payments?.[0]
    const paymentStatus = firstPayment?.status ?? order.status ?? ''

    log.info('mercadopago.order.polled', { orderId, status: paymentStatus })

    return jsonOk({
      orderId: order.id,
      status: order.status,
      statusDetail: order.status_detail,
      paymentStatus,
      paymentId: firstPayment?.id ?? null,
    })
  } catch (err) {
    if (err instanceof MercadoPagoError) {
      log.error('mercadopago.order.poll_failed', { orderId, status: err.status, message: err.message })
      throw errors.upstream(`Mercado Pago: ${err.message}`)
    }
    throw err
  }
})
