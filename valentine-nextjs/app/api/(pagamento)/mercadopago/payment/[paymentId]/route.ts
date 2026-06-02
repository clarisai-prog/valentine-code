import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getPayment, MercadoPagoError } from '@/lib/pagamento/mercadoPagoClient'
import { env } from '@/lib/env'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

export const GET = withApi('mercadopago.payment.get', async (req, { log }) => {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado')
  }

  const user = await requireUser()

  // Extrair paymentId da URL
  const url = new URL(req.url)
  const segments = url.pathname.split('/')
  const paymentId = segments[segments.length - 1]

  if (!paymentId) {
    throw errors.badRequest('paymentId inválido')
  }

  // Validar que o payment pertence a um pagamento do usuário autenticado
  const db = supabaseAdmin()
  const { data: pagamento } = await db
    .from('pagamentos_presentes')
    .select('presente_id')
    .eq('transacao_id', paymentId)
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
    const payment = await getPayment(env.MERCADO_PAGO_ACCESS_TOKEN, paymentId)

    const status = typeof payment.status === 'string' ? payment.status : ''
    const statusDetail = typeof payment.status_detail === 'string' ? payment.status_detail : ''

    log.info('mercadopago.payment.polled', { paymentId, status })

    return jsonOk({
      paymentId,
      status,
      statusDetail,
      paymentStatus: status,
    })
  } catch (err) {
    if (err instanceof MercadoPagoError) {
      log.error('mercadopago.payment.poll_failed', { paymentId, status: err.status, message: err.message })
      throw errors.upstream(`Mercado Pago: ${err.message}`)
    }
    throw err
  }
})
