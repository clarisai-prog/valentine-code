import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getOrder, MercadoPagoError } from '@/lib/pagamento/mercadoPagoClient'
import { env } from '@/lib/env'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

export const GET = withApi('mercadopago.order.get', async (req, { log }) => {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado')
  }

  const user = await requireUser()

  // Extrair orderId da URL
  const url = new URL(req.url)
  const segments = url.pathname.split('/')
  const orderId = segments[segments.length - 1]

  if (!orderId || !orderId.startsWith('ord_')) {
    throw errors.badRequest('orderId inválido')
  }

  // Validar que a order pertence a um pagamento do usuário autenticado
  const db = supabaseAdmin()
  const { data: pagamento } = await db
    .from('pagamentos_presentes')
    .select('presente_id')
    .eq('transacao_id', orderId)
    .single()

  if (!pagamento) throw errors.forbidden('Acesso negado')

  const { data: presente } = await db
    .from('presentes')
    .select('usuario_id')
    .eq('id', pagamento.presente_id)
    .single()

  if (!presente || presente.usuario_id !== user.id) {
    throw errors.forbidden('Acesso negado')
  }

  try {
    const order = await getOrder(env.MERCADO_PAGO_ACCESS_TOKEN, orderId)

    const firstPayment = order.transactions?.payments?.[0]
    const paymentStatus = firstPayment?.status ?? order.status ?? ''

    log.info('mercadopago.order.polled', { orderId, status: paymentStatus })

    return jsonOk({
      orderId: order.id,
      status: order.status,
      statusDetail: order.status_detail,
      paymentStatus,
      paymentId: firstPayment?.id ?? null,
    })
  } catch (err) {
    if (err instanceof MercadoPagoError) {
      log.error('mercadopago.order.poll_failed', { orderId, status: err.status, message: err.message })
      throw errors.upstream(`Mercado Pago: ${err.message}`)
    }
    throw err
  }
})
