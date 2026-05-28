import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'

export const POST = withApi('admin.pagamentos.reembolsar', async (req, { log }) => {
  await requireAdmin()
  // TODO: implementar reembolso real no Mercado Pago
  log.info('admin.pagamentos.reembolsar_stub')
  return NextResponse.json({ success: true, message: 'Reembolso executado (stub)' })
})
