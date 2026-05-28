import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { getOrder, getPayment, validateWebhookSignature, MercadoPagoError } from '@/lib/pagamento/mercadoPagoClient'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

export const POST = withApi('mercadopago.webhook', async (req, { log }) => {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado')
  }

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

  // ── Deduplicação — evitar processar a mesma notificação 2x ──────────────
  const db = supabaseAdmin()
  try {
    await db.from('processed_notifications').insert({
      notification_id: notificationId,
      processed_at: new Date().toISOString(),
    })
  } catch (err: unknown) {
    const pgCode = (err as { code?: string }).code
    if (pgCode === '23505') {
      // Unique violation — notificação já processada
      log.info('mercadopago.webhook.duplicado', { notificationId })
      return jsonOk({ received: true, deduplicated: true })
    }
    // Outro erro de DB — propagar para log e não mascarar
    log.error('mercadopago.webhook.db_error', { notificationId, pgCode, err })
    throw errors.internal('Falha ao registrar notificação')
  }

  // Validar assinatura HMAC se secret estiver configurado
  if (env.MERCADO_PAGO_WEBHOOK_SECRET) {
    const xSignature = req.headers.get('x-signature') ?? ''
    const xRequestId = req.headers.get('x-request-id') ?? ''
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

  // Buscar pelo transacao_id (orderId ou paymentId)
  const { data: pagamentos } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, status, cupom_id, valor, valor_desconto')
    .or(`transacao_id.eq.${orderId},transacao_id.eq.${paymentId}`)
    .limit(1)

  const pagamento = pagamentos?.[0]

  if (pagamento) {
    // Atualizar status
    const updatePayload: {
      status: 'pendente' | 'aprovado' | 'falhou'
      transacao_id?: string
    } = { status: novoStatus }
    if (paymentId && !orderId) {
      updatePayload.transacao_id = paymentId
    }

    await db.from('pagamentos_presentes').update(updatePayload).eq('id', pagamento.id)

    log.info('mercadopago.webhook.pagamento_atualizado', {
      pagamentoId: pagamento.id,
      presenteId: pagamento.presente_id,
      antigoStatus: pagamento.status,
      novoStatus,
    })

    // Se aprovado, liberar presente
    if (novoStatus === 'aprovado') {
      const { data: presente } = await db
        .from('presentes')
        .select('id, status_ativo')
        .eq('id', pagamento.presente_id)
        .single()

      if (presente && !presente.status_ativo) {
        await db
          .from('presentes')
          .update({ status_ativo: true, status_pagamento: 'pago' })
          .eq('id', presente.id)

        log.info('mercadopago.webhook.presente_liberado', { presenteId: presente.id })
      }

      // Registrar uso do cupom se houver
      if (pagamento.cupom_id) {
        // Buscar usuario_id REAL do dono do presente (não confundir com presente_id)
        const { data: presenteDono } = await db
          .from('presentes')
          .select('usuario_id')
          .eq('id', pagamento.presente_id)
          .single()

        const usuarioId = presenteDono?.usuario_id
        if (usuarioId) {
          const { data: cupomExistente } = await db
            .from('uso_cupons')
            .select('id')
            .eq('cupom_id', pagamento.cupom_id)
            .eq('usuario_id', usuarioId)
            .maybeSingle()

          if (!cupomExistente) {
            const valorOriginal = pagamento.valor + pagamento.valor_desconto
            await db.from('uso_cupons').insert({
              cupom_id: pagamento.cupom_id,
              usuario_id: usuarioId,
              pagamento_id: pagamento.id,
              valor_original: valorOriginal,
              valor_desconto: pagamento.valor_desconto,
              valor_final: pagamento.valor,
            })
          }
        }
      }
    }
  } else {
    log.warn('mercadopago.webhook.pagamento_nao_encontrado', { orderId, paymentId })
  }

  return jsonOk({ received: true, status: novoStatus })
})
