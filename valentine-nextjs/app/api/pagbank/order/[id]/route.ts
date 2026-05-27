import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { errors } from '@/lib/errors'
import { getOrder, isOrderPaid } from '@/lib/pagamento/pagbankClient'
import { getPagamentoByTransacao, getPresenteById } from '@/lib/presente/presenteRepository'

export const runtime = 'nodejs'

// GET /api/pagbank/order/[id] — polling de status do pedido Pix
export const GET = withApi<{ id: string }>(
  'pagbank/order/[id]',
  async (_req: NextRequest, ctx) => {
    const user = await requireUser()
    const orderId = ctx.params.id

    const pagamento = await getPagamentoByTransacao(orderId)
    if (!pagamento) throw errors.notFound('Pedido não encontrado')

    const presente = await getPresenteById(pagamento.presente_id)
    if (!presente || presente.usuario_id !== user.id) throw errors.notFound('Pedido não encontrado')

    const order = await getOrder(orderId)
    const paid = isOrderPaid(order)

    return jsonOk({
      orderId: order.id,
      status: order.charges[0]?.status ?? 'WAITING',
      paid,
      presenteAtivo: presente.status_ativo,
      pagamentoStatus: pagamento.status,
      linkHash: paid ? presente.link_hash : null,
      codigoProtecao: paid ? presente.codigo_protecao : null,
    })
  }
)
