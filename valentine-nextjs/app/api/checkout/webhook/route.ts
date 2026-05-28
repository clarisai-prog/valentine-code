import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

/**
 * Webhook do InfinitePay.
 * Recebe POST quando o pagamento é aprovado.
 */
export const POST = withApi('checkout_webhook', async (req: NextRequest) => {
  const body = await req.json().catch(() => ({}))

  logger.info('infinitepay_webhook_received', {
    body,
    headers: Object.fromEntries(req.headers.entries()),
  })

  // TODO: processar pagamento confirmado
  // Atualizar presente como pago, enviar e-mail, etc.

  return jsonOk({ received: true })
})
