import 'server-only'

// PagBank API v4 (PagSeguro)
// Produção: https://api.pagseguro.com
// Sandbox:  https://sandbox.api.pagseguro.com
const BASE_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://api.pagseguro.com'
    : 'https://sandbox.api.pagseguro.com'

function getToken(): string {
  const token = process.env.PAGBANK_TOKEN
  if (!token) throw new Error('PAGBANK_TOKEN não configurado')
  return token
}

async function pagbankFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers as Record<string, string>),
    },
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`PagBank ${res.status}: ${body}`)
  }

  return res.json() as Promise<T>
}

// ─── Tipos ───────────────────────────────────────────────────────────────────

export interface PagBankQrCode {
  id: string
  expiration_date: string
  text: string // código Pix copia-e-cola
  links: Array<{ rel: string; href: string; media: string; type: string }>
}

export interface PagBankCharge {
  id: string
  reference_id: string
  status: 'AUTHORIZED' | 'PAID' | 'IN_ANALYSIS' | 'DECLINED' | 'CANCELLED' | 'WAITING'
  amount: { value: number; currency: string; summary: { total: number; paid: number; refunded: number } }
  payment_method?: {
    type: 'PIX' | 'CREDIT_CARD' | 'BOLETO'
    pix?: {
      qr_codes: PagBankQrCode[]
    }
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

// ─── Pedido Pix (pagamento único) ────────────────────────────────────────────

export interface CreatePixOrderParams {
  referenceId: string       // ID interno do pedido
  customerName: string
  customerEmail: string
  customerTaxId: string     // CPF (apenas dígitos)
  itemName: string
  amountCents: number       // valor em centavos (ex: 990 = R$9,90)
  webhookUrl: string
  expirationMinutes?: number // padrão 60 min
}

export async function createPixOrder(params: CreatePixOrderParams): Promise<PagBankOrder> {
  const expiration = new Date(
    Date.now() + (params.expirationMinutes ?? 60) * 60 * 1000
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
      items: [
        {
          reference_id: params.referenceId,
          name: params.itemName,
          quantity: 1,
          unit_amount: params.amountCents,
        },
      ],
      notification_urls: [params.webhookUrl],
      charges: [
        {
          reference_id: params.referenceId,
          description: params.itemName,
          amount: {
            value: params.amountCents,
            currency: 'BRL',
          },
          payment_method: {
            type: 'PIX',
            installments: 1,
            capture: true,
            soft_descriptor: 'AmOri',
          },
          payment_method_flows: [
            {
              type: 'PIX',
              pix: {
                expiration_date: expiration,
              },
            },
          ],
        },
      ],
    }),
  })
}

// ─── Consulta de pedido ───────────────────────────────────────────────────────

export async function getOrder(orderId: string): Promise<PagBankOrder> {
  return pagbankFetch<PagBankOrder>(`/orders/${orderId}`)
}

// ─── Assinaturas recorrentes ─────────────────────────────────────────────────

export interface CreateSubscriptionParams {
  referenceId: string
  planId: string            // pagbank_plan_id da tabela plans
  customerName: string
  customerEmail: string
  customerTaxId: string     // CPF
  cardId: string            // token do cartão (gerado pelo PagBank.js no frontend)
  webhookUrl: string
}

export async function createSubscription(
  params: CreateSubscriptionParams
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

// ─── Pedido Cartão (pagamento único) ─────────────────────────────────────────

export interface CreateCardOrderParams {
  referenceId: string
  customerName: string
  customerEmail: string
  customerTaxId: string
  itemName: string
  amountCents: number
  cardId: string         // token gerado pelo PagBank.js no frontend
  installments?: number
  webhookUrl: string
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
      items: [
        {
          reference_id: params.referenceId,
          name: params.itemName,
          quantity: 1,
          unit_amount: params.amountCents,
        },
      ],
      notification_urls: [params.webhookUrl],
      charges: [
        {
          reference_id: params.referenceId,
          description: params.itemName,
          amount: {
            value: params.amountCents,
            currency: 'BRL',
          },
          payment_method: {
            type: 'CREDIT_CARD',
            installments: params.installments ?? 1,
            capture: true,
            soft_descriptor: 'AmOri',
            card: { id: params.cardId },
          },
        },
      ],
    }),
  })
}
