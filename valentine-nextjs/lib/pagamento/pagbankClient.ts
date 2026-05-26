import 'server-only'

// PAGBANK_ENV=sandbox força sandbox mesmo em produção.
// Útil para testes de integração sem alterar NODE_ENV.
const BASE_URL =
  process.env.PAGBANK_ENV === 'sandbox' || process.env.NODE_ENV !== 'production'
    ? 'https://sandbox.api.pagseguro.com'
    : 'https://api.pagseguro.com'

function getToken(): string {
  const token = process.env.PAGBANK_TOKEN
  if (!token) throw new Error('PAGBANK_TOKEN não configurado')
  return token
}

export class PagBankError extends Error {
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
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers as Record<string, string>),
    },
  })

  const text = await res.text()
  if (!res.ok) throw new PagBankError(res.status, text, path)

  return JSON.parse(text) as T
}

// Re-exporta os tipos e funções do pagbank.ts com PAGBANK_ENV support.
// Esta versão substitui a lógica de BASE_URL do pagbank.ts.
export type {
  PagBankOrder,
  PagBankCharge,
  PagBankQrCode,
  CreatePixOrderParams,
  CreateCardOrderParams,
} from './pagbank'

export {
  isOrderPaid,
  extractPixQrCode,
} from './pagbank'

import type { PagBankOrder, CreatePixOrderParams, CreateCardOrderParams } from './pagbank'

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
