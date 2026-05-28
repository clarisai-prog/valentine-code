import { type Page } from '@playwright/test'

export interface MockCheckoutResult {
  orderId: string
  status: string
  paymentId?: string
  qrCode?: string
  qrCodeBase64?: string
  ticketUrl?: string
  challengeUrl?: string | null
  total?: number
  desconto?: number
}

/**
 * Intercepta `POST /api/mercadopago/checkout` e retorna mock.
 */
export async function mockCheckout(page: Page, result: MockCheckoutResult) {
  await page.route('/api/mercadopago/checkout', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        orderId: result.orderId,
        status: result.status,
        statusDetail: result.status,
        paymentId: result.paymentId ?? null,
        qrCode: result.qrCode ?? null,
        qrCodeBase64: result.qrCodeBase64 ?? null,
        ticketUrl: result.ticketUrl ?? null,
        challengeUrl: result.challengeUrl ?? null,
        total: result.total ?? 79,
        desconto: result.desconto ?? 0,
        metodo: 'pix',
      }),
    })
  })
}

/**
 * Intercepta `GET /api/mercadopago/order/:id` e retorna sequência de status.
 * A cada chamada, avança para o próximo status da lista.
 */
export async function mockOrderPolling(page: Page, orderId: string, statuses: string[]) {
  let callIndex = 0
  await page.route(`/api/mercadopago/order/${orderId}`, async (route) => {
    const status = statuses[Math.min(callIndex, statuses.length - 1)] ?? 'pending'
    callIndex++
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        orderId,
        status,
        paymentStatus: status,
      }),
    })
  })
}

/**
 * Intercepta `GET /api/mercadopago/order/:id` com status fixo.
 */
export async function mockOrderStatus(page: Page, orderId: string, status: string) {
  await page.route(`/api/mercadopago/order/${orderId}`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        orderId,
        status,
        paymentStatus: status,
      }),
    })
  })
}
