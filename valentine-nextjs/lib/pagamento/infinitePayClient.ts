import 'server-only'
import { errors } from '@/lib/errors'
import { logger } from '@/lib/logger'

const BASE_URL = 'https://api.infinitepay.io'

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
}

export interface CreateCheckoutParams {
  handle: string
  items: Array<{ quantity: number; price: number; description: string }>
  orderNsu: string
  redirectUrl: string
  webhookUrl: string
}

// ─── Funções ─────────────────────────────────────────────────────────────────

export async function createCheckoutLink(params: CreateCheckoutParams): Promise<CheckoutLinkResponse> {
  return infinitePayFetch<CheckoutLinkResponse>('/invoices/public/checkout/links', {
    method: 'POST',
    body: JSON.stringify({
      handle: params.handle,
      itens: params.items,
      order_nsu: params.orderNsu,
      redirect_url: params.redirectUrl,
      webhook_url: params.webhookUrl,
    }),
  })
}

export async function checkPaymentStatus(slug: string): Promise<PaymentStatusResponse> {
  return infinitePayFetch<PaymentStatusResponse>('/invoices/public/checkout/payment_check', {
    method: 'POST',
    body: JSON.stringify({ slug }),
  })
}