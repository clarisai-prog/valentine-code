import 'server-only'
import { errors } from '@/lib/errors'
import { logger } from '@/lib/logger'

const BASE_URL = 'https://api.checkout.infinitepay.io'

class InfinitePayError extends Error {
  readonly isUpstreamError = true
  constructor(
    public readonly status: number,
    public readonly body: string,
    public readonly path: string,
  ) {
    super(`InfinitePay ${status} em ${path}: ${body}`)
    this.name = 'InfinitePayError'
  }
}

async function infinitePayFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${path}`
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    },
  })

  const text = await res.text()
  if (!res.ok) {
    logger.warn('infinitepay_fetch_error', {
      status: res.status,
      path,
      bodyPreview: text.slice(0, 200),
    })
    throw new InfinitePayError(res.status, text, path)
  }

  return JSON.parse(text) as T
}

// ─── Tipos ───────────────────────────────────────────────────────────────────

export interface CheckoutLinkResponse {
  link: string
  slug: string
}

export interface PaymentStatusResponse {
  success: boolean
  paid: boolean
  amount: number
  paid_amount: number
  capture_method: 'pix' | 'credit_card' | string
  order_nsu?: string
  transaction_nsu?: string
  receipt_url?: string
  installments?: number
}

export interface CreateCheckoutParams {
  handle: string
  items: Array<{ quantity: number; price: number; description: string }>
  orderNsu: string
  redirectUrl: string
  webhookUrl: string
  customer?: {
    name?: string
    email?: string
    phone_number?: string
  }
}

// ─── Funções ─────────────────────────────────────────────────────────────────

export async function createCheckoutLink(params: CreateCheckoutParams): Promise<CheckoutLinkResponse> {
  const payload: Record<string, unknown> = {
    handle: params.handle,
    items: params.items,
    order_nsu: params.orderNsu,
    redirect_url: params.redirectUrl,
    webhook_url: params.webhookUrl,
  }
  if (params.customer) {
    payload.customer = params.customer
  }

  return infinitePayFetch<CheckoutLinkResponse>('/links', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function checkPaymentStatus(params: {
  handle: string
  slug: string
  orderNsu?: string
  transactionNsu?: string
}): Promise<PaymentStatusResponse> {
  const payload: Record<string, unknown> = {
    handle: params.handle,
    slug: params.slug,
  }
  if (params.orderNsu) payload.order_nsu = params.orderNsu
  if (params.transactionNsu) payload.transaction_nsu = params.transactionNsu

  return infinitePayFetch<PaymentStatusResponse>('/payment_check', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}