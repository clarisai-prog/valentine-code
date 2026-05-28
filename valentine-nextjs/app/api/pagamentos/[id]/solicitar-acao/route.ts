import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'

export const POST = withApi('pagamentos.solicitar-acao', async (req, { log }) => {
  const user = await requireUser()
  const body = await req.json().catch(() => ({}))
  // TODO: inserir na tabela solicitacoes_usuario
  log.info('pagamentos.solicitar_acao_stub', { userId: user.id, tipo: body.tipo })
  return NextResponse.json({ success: true, message: 'Solicitação registrada (stub)' })
})
