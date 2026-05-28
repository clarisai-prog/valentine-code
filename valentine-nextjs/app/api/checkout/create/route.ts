import { NextRequest } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { errors } from '@/lib/errors'
import { createCheckoutLink } from '@/lib/pagamento/infinitePayClient'
import { createPagamentoPendente } from '@/lib/presente/presenteRepository'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const bodySchema = z.object({
  presenteId: z.string().uuid(),
  planoTipo: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  addJornada: z.boolean(),
  addCeuEstelar: z.boolean(),
  addMomentoFinal: z.boolean(),
  cupomCodigo: z.string().optional(),
  customerName: z.string().optional(),
  customerEmail: z.string().email().optional(),
  customerPhone: z.string().optional(),
})

export const POST = withApi('checkout_create', async (req: NextRequest) => {
  const body = bodySchema.parse(await req.json())

  const handle = env.INFINITE_PAY_HANDLE
  if (!handle) {
    throw errors.upstream('INFINITE_PAY_HANDLE não configurado no ambiente')
  }

  // Monta os itens do pedido
  const { PLANO_PRECOS, PLANO_NOMES, PLANO_INCLUI_ADDONS, ADDON_PRECOS } = await import('@/lib/presente/presenteConfig')
  const base = PLANO_PRECOS[body.planoTipo] ?? PLANO_PRECOS[2]
  const inclusos = PLANO_INCLUI_ADDONS[body.planoTipo] ?? []
  const descricao = PLANO_NOMES[body.planoTipo] ?? 'Plano AmOri'

  const items: Array<{ quantity: number; price: number; description: string }> = [
    { quantity: 1, price: base, description: descricao },
  ]

  if (body.addJornada && !inclusos.includes('jornada')) {
    items.push({ quantity: 1, price: ADDON_PRECOS.jornada, description: 'Jornada Jogável' })
  }
  if (body.addCeuEstelar && !inclusos.includes('ceu_estelar')) {
    items.push({ quantity: 1, price: ADDON_PRECOS.ceu_estelar, description: 'Céu Estelar' })
  }
  if (body.addMomentoFinal && !inclusos.includes('momento_final')) {
    items.push({ quantity: 1, price: ADDON_PRECOS.momento_final, description: 'Momento Final' })
  }

  const baseUrl = env.NEXT_PUBLIC_BASE_URL
  const redirectUrl = `${baseUrl}/comprovante/${body.presenteId}?status=paid`
  const webhookUrl = `${baseUrl}/api/checkout/webhook`

  const customer: { name?: string; email?: string; phone_number?: string } = {}
  if (body.customerName) customer.name = body.customerName
  if (body.customerEmail) customer.email = body.customerEmail
  if (body.customerPhone) customer.phone_number = body.customerPhone

  const linkData = await createCheckoutLink({
    handle,
    items,
    orderNsu: body.presenteId,
    redirectUrl,
    webhookUrl,
    customer: Object.keys(customer).length > 0 ? customer : undefined,
  })

  // Cria registro de pagamento pendente no banco
  // Usamos order_nsu (presenteId) como identificador único para rastreamento
  await createPagamentoPendente({
    presente_id: body.presenteId,
    tipo: 'plano',
    status: 'pendente',
    metodo: 'infinitepay',
    transacao_id: body.presenteId,
    valor: base + items.slice(1).reduce((s, i) => s + i.price, 0),
    pagbank_order: { url: linkData.url, handle },
  })

  return jsonOk({
    url: linkData.url,
  })
})
