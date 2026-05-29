import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { getClientIp } from '@/lib/http'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'
import { getOrder, getPayment, validateWebhookSignature, MercadoPagoError } from '@/lib/pagamento/mercadoPagoClient'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

export const POST = withApi('mercadopago.webhook', async (req, { log }) => {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado')
  }

  const ip = getClientIp(req)
  await enforceRateLimitDistributed(`mp_webhook:${ip}`, 100, 60_000)

  const url = new URL(req.url)
  const dataId = url.searchParams.get('data.id') ?? ''
  const type = url.searchParams.get('type') ?? ''

  // Ler body JSON (algumas notificações enviam body, outras só query params)
  let body: Record<string, unknown> = {}
  try {
    body = await req.json()
  } catch {
    // ignore — notificações legadas podem não ter body válido
  }

  const notificationId = (typeof body.id === 'string' ? body.id : null) ?? crypto.randomUUID()
  const topic = (typeof body.type === 'string' ? body.type : type) || 'unknown'
  const dataObj = body.data as Record<string, unknown> | undefined
  const resourceId = (typeof dataObj?.id === 'string' ? dataObj.id : dataId) ?? ''

  log.info('mercadopago.webhook.received', { topic, resourceId, notificationId })

  // Validar assinatura HMAC se secret estiver configurado
  if (env.MERCADO_PAGO_WEBHOOK_SECRET) {
    const xSignature = req.headers.get('x-signature') ?? ''
    const xRequestId = req.headers.get('x-request-id') ?? ''

    // Em produção, rejeitar webhooks sem headers de assinatura
    if (process.env.NODE_ENV === 'production' && (!xSignature || !xRequestId)) {
      log.warn('mercadopago.webhook.missing_signature_headers', { resourceId })
      throw errors.forbidden('Headers de assinatura obrigatórios')
    }

    if (xSignature && resourceId) {
      const valid = validateWebhookSignature({
        secret: env.MERCADO_PAGO_WEBHOOK_SECRET,
        xSignature,
        xRequestId,
        dataId: resourceId,
        fromQueryParam: Boolean(dataId),
      })
      if (!valid) {
        log.warn('mercadopago.webhook.invalid_signature', { xSignature, resourceId })
        throw errors.forbidden('Assinatura do webhook inválida')
      }
    }
  }

  if (!resourceId) {
    log.warn('mercadopago.webhook.missing_resource_id')
    return jsonOk({ received: true })
  }

  // Consultar status no Mercado Pago
  let mpStatus = ''
  let mpStatusDetail = ''
  let orderId = ''
  let paymentId = ''

  try {
    if (topic === 'order' || topic === 'orders') {
      const order = await getOrder(env.MERCADO_PAGO_ACCESS_TOKEN, resourceId)
      mpStatus = order.status ?? ''
      mpStatusDetail = order.status_detail ?? ''
      orderId = order.id
      // Pegar primeiro payment da order
      const firstPayment = order.transactions?.payments?.[0]
      if (firstPayment) {
        paymentId = firstPayment.id
        mpStatus = firstPayment.status ?? mpStatus
      }
    } else if (topic === 'payment' || topic === 'payments') {
      try {
        const payment = await getPayment(env.MERCADO_PAGO_ACCESS_TOKEN, resourceId)
        mpStatus = (typeof payment.status === 'string' ? payment.status : '') ?? ''
        mpStatusDetail = (typeof payment.status_detail === 'string' ? payment.status_detail : '') ?? ''
        paymentId = resourceId
        const orderObj = payment.order as Record<string, unknown> | undefined
        orderId = (typeof orderObj?.id === 'string' ? orderObj.id : '') ?? ''
      } catch (err) {
        // IDs da Orders API (pay_...) podem não ser compatíveis com /v1/payments (legacy).
        // Fallback: tentar obter via order.id do body da notificação.
        if (
          err instanceof MercadoPagoError &&
          err.status === 404 &&
          resourceId.startsWith('pay_')
        ) {
          const orderFromBody = body.order as Record<string, unknown> | undefined
          const fallbackOrderId = typeof orderFromBody?.id === 'string' ? orderFromBody.id : ''
          if (fallbackOrderId) {
            const order = await getOrder(env.MERCADO_PAGO_ACCESS_TOKEN, fallbackOrderId)
            mpStatus = order.status ?? ''
            mpStatusDetail = order.status_detail ?? ''
            orderId = order.id
            const firstPayment = order.transactions?.payments?.[0]
            if (firstPayment) {
              paymentId = firstPayment.id
              mpStatus = firstPayment.status ?? mpStatus
            }
          } else {
            throw err
          }
        } else {
          throw err
        }
      }
    } else {
      // Tópicos desconhecidos: responder 200 para parar retries
      log.info('mercadopago.webhook.unhandled_topic', { topic })
      return jsonOk({ received: true })
    }
  } catch (err) {
    log.error('mercadopago.webhook.fetch_failed', { topic, resourceId, err })
    // Não falhar com 5xx — o Mercado Pago reenviará. Responder 200 para evitar loop,
    // mas logar o erro para investigação manual.
    return jsonOk({ received: true, warning: 'Falha ao consultar status no Mercado Pago' })
  }

  log.info('mercadopago.webhook.status', { orderId, paymentId, mpStatus, mpStatusDetail })

  // Mapear status do Mercado Pago para nosso domínio
  const statusMap: Record<string, 'pendente' | 'aprovado' | 'falhou'> = {
    created: 'pendente',
    pending: 'pendente',
    in_process: 'pendente',
    processing: 'pendente',
    action_required: 'pendente',
    in_review: 'pendente',
    approved: 'aprovado',
    authorized: 'aprovado',
    processed: 'aprovado',
    accredited: 'aprovado',
    rejected: 'falhou',
    cancelled: 'falhou',
    refunded: 'falhou',
    charged_back: 'falhou',
    expired: 'falhou',
    failed: 'falhou',
  }

  const novoStatus = statusMap[mpStatus] ?? 'pendente'

  // ── Extrair dados enriquecidos do MP para persistência estruturada ──────
  let mpData: Record<string, unknown> | null = null

  if (topic === 'payment' || topic === 'payments') {
    try {
      const payment = await getPayment(env.MERCADO_PAGO_ACCESS_TOKEN, resourceId)
      const td = payment.transaction_details as Record<string, unknown> | undefined
      const po = payment.point_of_interaction as Record<string, unknown> | undefined
      const tx = po?.transaction_data as Record<string, unknown> | undefined
      const payer = payment.payer as Record<string, unknown> | undefined
      const ident = payer?.identification as Record<string, unknown> | undefined
      const feeDetails = payment.fee_details as Array<Record<string, unknown>> | undefined
      const refunds = payment.refunds as Array<Record<string, unknown>> | undefined

      mpData = {
        mp_payment_id: payment.id,
        status_detail: payment.status_detail,
        payment_method_id: payment.payment_method_id,
        payment_type_id: payment.payment_type_id,
        transaction_amount: payment.transaction_amount,
        net_received_amount: td?.net_received_amount,
        total_paid_amount: td?.total_paid_amount,
        installments: payment.installments,
        installment_amount: td?.installment_amount,
        date_approved: payment.date_approved,
        money_release_date: payment.money_release_date,
        money_release_status: payment.money_release_status,
        payer_email: payer?.email,
        payer_document: ident?.number,
        payer_name: payer?.first_name
          ? `${payer.first_name} ${payer.last_name ?? ''}`.trim()
          : undefined,
        qr_code: tx?.qr_code,
        ticket_url: tx?.ticket_url,
        live_mode: payment.live_mode,
        fee_details: feeDetails,
        refunds: refunds,
      }
    } catch (err) {
      log.warn('mercadopago.webhook.enrichment_failed', { resourceId, err })
      // Não falhar — processa com dados mínimos
    }
  }

  // ── Processamento atômico via RPC PostgreSQL ────────────────────────────
  const db = supabaseAdmin()
  const { data: rpcResult, error: rpcError } = await db
    .rpc('processar_webhook_mp', {
      p_notification_id: notificationId,
      p_order_id: orderId,
      p_payment_id: paymentId,
      p_novo_status: novoStatus,
      p_mp_data: mpData,
    })
    .select('*')
    .single()

  if (rpcError) {
    log.error('mercadopago.webhook.rpc_error', { notificationId, rpcError })
    throw errors.internal('Falha ao processar webhook atomicamente')
  }

  const result = rpcResult as { result: string; pagamento_id: string | null; presente_id: string | null } | null

  switch (result?.result) {
    case 'already_processed':
      log.info('mercadopago.webhook.duplicado', { notificationId })
      return jsonOk({ received: true, deduplicated: true })
    case 'not_found':
      log.warn('mercadopago.webhook.pagamento_nao_encontrado', { orderId, paymentId })
      return jsonOk({ received: true, status: novoStatus })
    case 'no_change':
      log.info('mercadopago.webhook.no_change', { pagamentoId: result?.pagamento_id, status: novoStatus })
      return jsonOk({ received: true, status: novoStatus })
    case 'success':
      log.info('mercadopago.webhook.success', {
        pagamentoId: result?.pagamento_id,
        presenteId: result?.presente_id,
        status: novoStatus,
      })
      return jsonOk({ received: true, status: novoStatus })
    default:
      log.error('mercadopago.webhook.unexpected_result', { result, notificationId })
      throw errors.internal('Resultado inesperado do processamento de webhook')
  }
})
