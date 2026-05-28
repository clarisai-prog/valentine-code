import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'

export const POST = withApi('admin.pagamentos.cancelar', async (req, { log }) => {
  await requireAdmin()
  // TODO: implementar cancelamento real no Mercado Pago
  log.info('admin.pagamentos.cancelar_stub')
  return NextResponse.json({ success: true, message: 'Cancelamento executado (stub)' })
})
