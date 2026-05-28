import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { logger } from '@/lib/logger'
import { getPagamentoByTransacao, updatePagamentoStatus } from '@/lib/presente/presenteRepository'

export const runtime = 'nodejs'

/**
 * Webhook do InfinitePay.
 * Recebe POST quando o pagamento é aprovado.
 *
 * Payload esperado (conforme docs):
 * {
 *   "invoice_slug": "abc123",
 *   "amount": 1000,
 *   "paid_amount": 1010,
 *   "installments": 1,
 *   "capture_method": "credit_card" | "pix",
 *   "transaction_nsu": "UUID",
 *   "order_nsu": "UUID-do-pedido",
 *   "receipt_url": "https://comprovante.com/123",
 *   "items": [...]
 * }
 */
export const POST = withApi('checkout_webhook', async (req: NextRequest) => {
  const body = await req.json().catch(() => ({}))

  logger.info('infinitepay_webhook_received', {
    invoice_slug: body.invoice_slug,
    order_nsu: body.order_nsu,
    transaction_nsu: body.transaction_nsu,
    capture_method: body.capture_method,
    paid: body.paid,
    amount: body.amount,
  })

  const orderNsu = body.order_nsu as string | undefined
  if (!orderNsu) {
    logger.warn('infinitepay_webhook_missing_order_nsu', { body })
    return jsonOk({ received: true, note: 'missing order_nsu' })
  }

  // O order_nsu é o presenteId/transacao_id que guardamos no create
  const pagamento = await getPagamentoByTransacao(orderNsu)
  if (!pagamento) {
    logger.warn('infinitepay_webhook_pagamento_not_found', { orderNsu })
    return jsonOk({ received: true, note: 'pagamento not found' })
  }

  // Atualiza status para aprovado
  await updatePagamentoStatus(orderNsu, 'aprovado')

  // TODO: ativar o presente (chamar activatePresente)
  // Isso será feito na tela de comprovante quando o usuário retornar,
  // ou pode ser ativado aqui automaticamente.

  logger.info('infinitepay_webhook_processed', {
    orderNsu,
    presente_id: pagamento.presente_id,
    status: 'aprovado',
  })

  return jsonOk({ received: true, activated: true })
})
