import 'server-only'
import { errors } from '@/lib/errors'
import { logger } from '@/lib/logger'

// PAGBANK_ENV=sandbox força sandbox mesmo em produção.
// Útil para testes de integração sem alterar NODE_ENV.
const BASE_URL =
  process.env.PAGBANK_ENV === 'sandbox' || process.env.NODE_ENV !== 'production'
    ? 'https://sandbox.api.pagseguro.com'
    : 'https://api.pagseguro.com'

function getToken(): string {
  const token = process.env.PAGBANK_TOKEN
  if (!token) throw errors.upstream('PAGBANK_TOKEN não configurado')
  return token
}

class PagBankError extends Error {
  readonly isUpstreamError = true
  constructor(
    public readonly status: number,
    public readonly body: string,
    public readonly path: string,
  ) {
    super(`PagBank ${status} em ${path}: ${body}`)
    this.name = 'PagBankError'
  }
}

async function pagbankFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${path}`
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers as Record<string, string>),
    },
  })

  const text = await res.text()
  if (!res.ok) {
    logger.warn('pagbank_fetch_error', { status: res.status, path, baseUrl: BASE_URL, bodyPreview: text.slice(0, 200) })
    throw new PagBankError(res.status, text, path)
  }

  return JSON.parse(text) as T
}

// ─── Tipos ───────────────────────────────────────────────────────────────────

export interface PagBankQrCode {
  id: string
  expiration_date: string
  text: string
  links: Array<{ rel: string; href: string; media: string; type: string }>
}

export interface PagBankCharge {
  id: string
  reference_id: string
  status: 'AUTHORIZED' | 'PAID' | 'IN_ANALYSIS' | 'DECLINED' | 'CANCELLED' | 'WAITING'
  amount: { value: number; currency: string; summary: { total: number; paid: number; refunded: number } }
  payment_method?: {
    type: 'PIX' | 'CREDIT_CARD' | 'BOLETO'
    pix?: { qr_codes: PagBankQrCode[] }
  }
  payment_response?: { code: string; message: string; reference: string }
}

export interface PagBankOrder {
  id: string
  reference_id: string
  created_at: string
  customer: { name: string; email: string; tax_id: string }
  items: Array<{ reference_id: string; name: string; quantity: number; unit_amount: number }>
  charges: PagBankCharge[]
  links: Array<{ rel: string; href: string }>
}

export interface PagBankSubscription {
  id: string
  reference_id: string
  status: 'ACTIVE' | 'SUSPENDED' | 'CANCELED' | 'TRIAL'
  plan: { id: string; name: string }
  customer: { name: string; email: string; tax_id: string }
  amount: { value: number; currency: string }
  created_at: string
  updated_at: string
  next_invoice_at?: string
}

export interface CreatePixOrderParams {
  referenceId: string
  customerName: string
  customerEmail: string
  customerTaxId: string
  itemName: string
  amountCents: number
  webhookUrl: string
  expirationMinutes?: number
}

export interface CreateCardOrderParams {
  referenceId: string
  customerName: string
  customerEmail: string
  customerTaxId: string
  itemName: string
  amountCents: number
  cardId: string
  installments?: number
  webhookUrl: string
}

export interface CreateSubscriptionParams {
  referenceId: string
  planId: string
  customerName: string
  customerEmail: string
  customerTaxId: string
  cardId: string
  webhookUrl: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function extractPixQrCode(order: PagBankOrder): PagBankQrCode | null {
  for (const charge of order.charges) {
    const qrCodes = charge.payment_method?.pix?.qr_codes
    if (qrCodes && qrCodes.length > 0) return qrCodes[0]
  }
  return null
}

export function isOrderPaid(order: PagBankOrder): boolean {
  return order.charges.some((c) => c.status === 'PAID')
}

// ─── Funções ─────────────────────────────────────────────────────────────────

export async function getOrder(orderId: string): Promise<PagBankOrder> {
  return pagbankFetch<PagBankOrder>(`/orders/${orderId}`)
}

export async function createCardOrder(params: CreateCardOrderParams): Promise<PagBankOrder> {
  return pagbankFetch<PagBankOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify({
      reference_id: params.referenceId,
      customer: {
        name: params.customerName,
        email: params.customerEmail,
        tax_id: params.customerTaxId.replace(/\D/g, ''),
      },
      items: [{
        reference_id: params.referenceId,
        name: params.itemName,
        quantity: 1,
        unit_amount: params.amountCents,
      }],
      notification_urls: [params.webhookUrl],
      charges: [{
        reference_id: params.referenceId,
        description: params.itemName,
        amount: { value: params.amountCents, currency: 'BRL' },
        payment_method: {
          type: 'CREDIT_CARD',
          installments: params.installments ?? 1,
          capture: true,
          soft_descriptor: 'AmOri',
          card: { id: params.cardId },
        },
      }],
    }),
  })
}

export async function createPixOrder(params: CreatePixOrderParams): Promise<PagBankOrder> {
  const expiration = new Date(
    Date.now() + (params.expirationMinutes ?? 60) * 60 * 1000,
  ).toISOString()

  return pagbankFetch<PagBankOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify({
      reference_id: params.referenceId,
      customer: {
        name: params.customerName,
        email: params.customerEmail,
        tax_id: params.customerTaxId.replace(/\D/g, ''),
      },
      items: [{
        reference_id: params.referenceId,
        name: params.itemName,
        quantity: 1,
        unit_amount: params.amountCents,
      }],
      notification_urls: [params.webhookUrl],
      charges: [{
        reference_id: params.referenceId,
        description: params.itemName,
        amount: { value: params.amountCents, currency: 'BRL' },
        payment_method: {
          type: 'PIX',
          installments: 1,
          capture: true,
          soft_descriptor: 'AmOri',
        },
        payment_method_flows: [{
          type: 'PIX',
          pix: { expiration_date: expiration },
        }],
      }],
    }),
  })
}

export async function createSubscription(
  params: CreateSubscriptionParams,
): Promise<PagBankSubscription> {
  return pagbankFetch<PagBankSubscription>('/subscriptions', {
    method: 'POST',
    body: JSON.stringify({
      reference_id: params.referenceId,
      plan: { id: params.planId },
      customer: {
        name: params.customerName,
        email: params.customerEmail,
        tax_id: params.customerTaxId.replace(/\D/g, ''),
      },
      payment_method: {
        type: 'CREDIT_CARD',
        card: { id: params.cardId },
      },
      notification_urls: [params.webhookUrl],
    }),
  })
}

export async function getSubscription(subscriptionId: string): Promise<PagBankSubscription> {
  return pagbankFetch<PagBankSubscription>(`/subscriptions/${subscriptionId}`)
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  await pagbankFetch(`/subscriptions/${subscriptionId}/cancel`, { method: 'PUT' })
}
