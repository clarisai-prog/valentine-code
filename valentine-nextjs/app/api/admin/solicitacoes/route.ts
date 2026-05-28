import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'

export const GET = withApi('admin.solicitacoes.list', async (_req, { log }) => {
  await requireAdmin()
  // TODO: buscar da tabela solicitacoes_usuario
  log.info('admin.solicitacoes.list_stub')
  return NextResponse.json({
    data: [
      {
        id: 'mock-1',
        pagamento_id: 'mock-pag-1',
        usuario_id: 'mock-user-1',
        usuario_email: 'usuario@exemplo.com',
        tipo: 'reembolso',
        motivo: 'Solicito reembolso porque comprei por engano.',
        status: 'pendente',
        created_at: new Date().toISOString(),
      },
    ],
  })
})
