import { type Page, type APIRequestContext } from '@playwright/test'

/**
 * Simula uma notificação de webhook do Mercado Pago
 * fazendo POST diretamente no endpoint local.
 */
export async function simulateWebhook(
  request: APIRequestContext,
  baseURL: string,
  opts: {
    orderId: string
    paymentId?: string
    topic?: 'order' | 'payment'
    status?: string
  },
) {
  const topic = opts.topic ?? 'order'
  const resourceId = opts.paymentId ?? opts.orderId

  return request.post(`${baseURL}/api/mercadopago/webhook`, {
    headers: {
      'Content-Type': 'application/json',
    },
    data: {
      id: crypto.randomUUID(),
      type: topic,
      data: { id: resourceId },
      order: { id: opts.orderId },
      status: opts.status ?? 'approved',
    },
  })
}
