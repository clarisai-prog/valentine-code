import crypto from 'crypto'

const BASE_URL = 'https://api.mercadopago.com'

/**
 * Valida formato do token do Mercado Pago e retorna mensagem amigável se houver problema.
 * Docs: https://www.mercadopago.com.ar/developers/en/docs/checkout-api-orders/payment-management/integration-errors
 */
export function validateAccessToken(token: string): { valid: true } | { valid: false; reason: string } {
  if (!token || token.trim().length < 20) {
    return { valid: false, reason: 'MERCADO_PAGO_ACCESS_TOKEN não está configurado ou está muito curto.' }
  }
  if (token.startsWith('TEST-')) {
    return {
      valid: false,
      reason:
        'O token do Mercado Pago começa com TEST- (credenciais de teste). ' +
        'A Orders API v1 NÃO suporta tokens de teste. ' +
        'Use credenciais de PRODUÇÃO (APP_USR-...) mesmo no sandbox, ' +
        'ou crie um test user com credenciais de produção. ' +
        'Docs: https://www.mercadopago.com.br/developers/panel/credentials',
    }
  }
  if (!token.startsWith('APP_USR-') && !token.startsWith('Bearer ')) {
    return {
      valid: false,
      reason:
        'O token do Mercado Pago parece inválido. ' +
        'Deve começar com APP_USR- (produção) ou TEST- (sandbox legado). ' +
        'Verifique no painel: https://www.mercadopago.com.br/developers/panel/credentials',
    }
  }
  return { valid: true }
}

export interface CreateOrderParams {
  accessToken: string
  externalReference: string
  totalAmount: number
  payerEmail: string
  payerName?: string
  payerFirstName?: string
  payerCpf?: string
  paymentMethod: {
    id: string
    type: string
    token?: string
    installments?: number
  }
  transactionSecurity?: {
    validation: 'on_fraud_risk' | 'never'
    liability_shift: 'required'
  }
  notificationUrl?: string
  idempotencyKey?: string
}

export interface MercadoPagoPaymentMethod {
  id: string
  type: string
  qr_code?: string
  qr_code_base64?: string
  ticket_url?: string
  transaction_security?: {
    url?: string
    validation?: string
    liability_shift?: string
    status?: string
  }
}

export interface MercadoPagoPayment {
  id: string
  status: string
  status_detail: string
  payment_method: MercadoPagoPaymentMethod
}

export interface MercadoPagoOrder {
  id: string
  status: string
  status_detail: string
  external_reference?: string
  total_amount?: string
  transactions?: {
    payments?: MercadoPagoPayment[]
  }
}

export class MercadoPagoError extends Error {
  isUpstreamError = true
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'MercadoPagoError'
    this.status = status
  }
}

function mpHeaders(accessToken: string, idempotencyKey?: string, deviceSessionId?: string) {
  const h: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
  if (idempotencyKey) h['X-Idempotency-Key'] = idempotencyKey
  if (deviceSessionId) h['X-meli-session-id'] = deviceSessionId
  return h
}

/**
 * Cria pagamento via Payments API v1 — API oficial para Card Payment Brick.
 * Docs: https://www.mercadopago.com.br/developers/en/docs/checkout-bricks/card-payment-brick/payment-submission
 */
export async function createPayment(params: {
  accessToken: string
  externalReference: string
  totalAmount: number
  payerEmail: string
  payerName?: string
  payerCpf?: string
  paymentMethodId: string
  cardToken?: string
  installments?: number
  notificationUrl?: string
  idempotencyKey?: string
  deviceSessionId?: string
  description?: string
  additionalInfo?: Record<string, unknown>
}): Promise<{
  id: string
  status: string
  status_detail: string
  point_of_interaction?: {
    transaction_data?: {
      qr_code?: string
      qr_code_base64?: string
      ticket_url?: string
    }
  }
  transaction_details?: {
    external_resource_url?: string
  }
  three_ds_info?: {
    external_resource_url?: string
    creq?: string
  }
}> {
  const tokenCheck = validateAccessToken(params.accessToken)
  if (!tokenCheck.valid) {
    throw new MercadoPagoError(tokenCheck.reason, 401)
  }

  const body: Record<string, unknown> = {
    transaction_amount: params.totalAmount,
    payment_method_id: params.paymentMethodId,
    payer: {
      email: params.payerEmail,
      ...(params.payerName ? { first_name: params.payerName.split(' ')[0], last_name: params.payerName.split(' ').slice(1).join(' ') || undefined } : {}),
      ...(params.payerCpf ? { identification: { type: 'CPF', number: params.payerCpf } } : {}),
    },
    external_reference: params.externalReference,
    three_d_secure_mode: 'optional',
    ...(params.description ? { description: params.description } : {}),
    ...(params.additionalInfo ? { additional_info: params.additionalInfo } : {}),
    ...(params.notificationUrl ? { notification_url: params.notificationUrl } : {}),
    ...(params.cardToken ? { token: params.cardToken } : {}),
    ...(params.installments ? { installments: params.installments } : {}),
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  const res = await fetch(`${BASE_URL}/v1/payments`, {
    method: 'POST',
    headers: mpHeaders(params.accessToken, params.idempotencyKey, params.deviceSessionId),
    body: JSON.stringify(body),
    signal: controller.signal,
  })
  clearTimeout(timeout)

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    console.error('[mercadopago.createPayment] failed', {
      status: res.status,
      errorMessage: data.message ?? data.error?.message,
    })
    throw new MercadoPagoError(
      data.message ?? data.error?.message ?? `Mercado Pago retornou ${res.status}`,
      res.status,
    )
  }

  return data as ReturnType<typeof createPayment>
}

/**
 * Cria order via Orders API v1 — usada para PIX (mais novo que Payments API).
 * Nota: requer token de produção (APP_USR-...). Tokens TEST- não funcionam.
 */
export async function createOrder(params: CreateOrderParams): Promise<MercadoPagoOrder> {
  const tokenCheck = validateAccessToken(params.accessToken)
  if (!tokenCheck.valid) {
    throw new MercadoPagoError(tokenCheck.reason, 401)
  }

  const paymentMethodBody: Record<string, unknown> = {
    id: params.paymentMethod.id,
    type: params.paymentMethod.type,
    ...(params.paymentMethod.token ? { token: params.paymentMethod.token } : {}),
    ...(params.paymentMethod.installments ? { installments: params.paymentMethod.installments } : {}),
  }

  const body: Record<string, unknown> = {
    type: 'online',
    processing_mode: 'automatic',
    total_amount: params.totalAmount.toFixed(2),
    external_reference: params.externalReference,
    payer: {
      email: params.payerEmail,
      ...(params.payerFirstName ? { first_name: params.payerFirstName } : {}),
      ...(params.payerName ? { last_name: params.payerName.split(' ').slice(1).join(' ') || undefined } : {}),
      ...(params.payerCpf ? { identification: { type: 'CPF', number: params.payerCpf } } : {}),
    },
    transactions: {
      payments: [
        {
          amount: params.totalAmount.toFixed(2),
          payment_method: paymentMethodBody,
        },
      ],
    },
    ...(params.notificationUrl ? { notification_url: params.notificationUrl } : {}),
  }

  // 3DS transaction security vai em config.online (não dentro do payment_method)
  if (params.transactionSecurity) {
    body.config = {
      online: {
        transaction_security: params.transactionSecurity,
      },
    }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  const res = await fetch(`${BASE_URL}/v1/orders`, {
    method: 'POST',
    headers: mpHeaders(params.accessToken, params.idempotencyKey),
    body: JSON.stringify(body),
    signal: controller.signal,
  })
  clearTimeout(timeout)

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    console.error('[mercadopago.createOrder] failed', {
      status: res.status,
      errorMessage: data.message ?? data.error?.message,
    })
    throw new MercadoPagoError(
      data.message ?? data.error?.message ?? `Mercado Pago retornou ${res.status}`,
      res.status,
    )
  }

  return data as MercadoPagoOrder
}

export async function getOrder(accessToken: string, orderId: string): Promise<MercadoPagoOrder> {
  const res = await fetch(`${BASE_URL}/v1/orders/${orderId}`, {
    headers: mpHeaders(accessToken),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new MercadoPagoError(
      data.message ?? `Mercado Pago retornou ${res.status}`,
      res.status,
    )
  }
  return data as MercadoPagoOrder
}

export async function getPayment(accessToken: string, paymentId: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE_URL}/v1/payments/${paymentId}`, {
    headers: mpHeaders(accessToken),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new MercadoPagoError(
      data.message ?? `Mercado Pago retornou ${res.status}`,
      res.status,
    )
  }
  return data
}

export async function cancelPayment(accessToken: string, paymentId: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE_URL}/v1/payments/${paymentId}`, {
    method: 'PUT',
    headers: mpHeaders(accessToken),
    body: JSON.stringify({ status: 'cancelled' }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new MercadoPagoError(
      data.message ?? `Mercado Pago retornou ${res.status}`,
      res.status,
    )
  }
  return data
}

export async function refundPayment(accessToken: string, paymentId: string, amount?: number): Promise<Record<string, unknown>> {
  const body: Record<string, unknown> = amount ? { amount } : {}
  const res = await fetch(`${BASE_URL}/v1/payments/${paymentId}/refunds`, {
    method: 'POST',
    headers: mpHeaders(accessToken),
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new MercadoPagoError(
      data.message ?? `Mercado Pago retornou ${res.status}`,
      res.status,
    )
  }
  return data
}

// Valida assinatura HMAC-SHA256 do webhook Mercado Pago.
// Documentação: https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks
export function validateWebhookSignature({
  secret,
  xSignature,
  xRequestId,
  dataId,
  fromQueryParam = false,
}: {
  secret: string
  xSignature: string
  xRequestId: string
  dataId: string
  fromQueryParam?: boolean
}): boolean {
  // Extrair ts e v1 do header x-signature (formato: ts=...,v1=...)
  const parts = xSignature.split(',')
  let ts = ''
  let hash = ''
  for (const part of parts) {
    const [key, value] = part.split('=')
    if (!key || !value) continue
    const k = key.trim()
    const v = value.trim()
    if (k === 'ts') ts = v
    if (k === 'v1') hash = v
  }

  if (!ts || !hash) return false

  // Se data.id veio de query param e é alfanumérico, converter para minúsculas
  // conforme documentação oficial do Mercado Pago.
  const normalizedId = fromQueryParam && /^[a-zA-Z0-9]+$/.test(dataId) ? dataId.toLowerCase() : dataId

  // Template: id:<data.id>;request-id:<x-request-id>;ts:<ts>;
  const manifest = `id:${normalizedId};request-id:${xRequestId};ts:${ts};`

  const expected = crypto
    .createHmac('sha256', secret)
    .update(manifest)
    .digest('hex')

  return expected === hash
}
