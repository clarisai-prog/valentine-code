import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'

export const POST = withApi('admin.pagamentos.desativar', async (req, { log }) => {
  await requireAdmin()
  // TODO: implementar desativação real do presente
  log.info('admin.pagamentos.desativar_stub')
  return NextResponse.json({ success: true, message: 'Presente desativado (stub)' })
})
