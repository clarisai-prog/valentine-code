import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'

export const GET = withApi('pagamentos.presente.list', async (req, { log }) => {
  await requireUser()
  // TODO: buscar pagamentos_presentes do presente
  log.info('pagamentos.presente.list_stub')
  return NextResponse.json({
    data: [
      {
        id: 'mock-pag-1',
        presente_id: 'mock-presente',
        tipo: 'plano',
        transacao_id: 'ord_mock',
        valor: 79,
        metodo: 'mercadopago_pix',
        status: 'pendente',
        created_at: new Date().toISOString(),
      },
    ],
  })
})
