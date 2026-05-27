import { NextRequest } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { errors } from '@/lib/errors'
import { createPixOrder, extractPixQrCode } from '@/lib/pagamento/pagbankClient'
import {
  getPresenteById,
  createPagamentoPendente,
  JOGO_PRECOS,
} from '@/lib/presente/presenteRepository'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const bodySchema = z.object({
  presenteId: z.string().uuid(),
  taxId: z.string().min(11).max(14).transform((v) => v.replace(/\D/g, '')),
})

export const POST = withApi('pagbank/addon-jogo', async (req: NextRequest) => {
  const user = await requireUser()
  const { presenteId, taxId } = bodySchema.parse(await req.json())

  const presente = await getPresenteById(presenteId)
  if (!presente || presente.usuario_id !== user.id) throw errors.notFound('Presente não encontrado')
  if (!presente.status_ativo) throw errors.badRequest('Ative o presente antes de adicionar o Jogo')
  if (presente.addon_jogo) throw errors.badRequest('Jogo Temático já está ativo neste presente')

  const planoTipo = (presente.plano_tipo ?? 1) as 1 | 2 | 3
  const precoBrl = JOGO_PRECOS[planoTipo]
  const totalCents = Math.round(precoBrl * 100)

  const webhookUrl = `${env.NEXT_PUBLIC_BASE_URL}/api/pagbank/webhook`
  const referenceId = `jogo-${presenteId}-${Date.now()}`

  const order = await createPixOrder({
    referenceId,
    customerName: user.user_metadata?.full_name ?? user.email ?? 'Cliente',
    customerEmail: user.email!,
    customerTaxId: taxId,
    itemName: 'Espaço AmOri — Jogo Temático',
    amountCents: totalCents,
    webhookUrl,
    expirationMinutes: 60,
  })

  const qrCode = extractPixQrCode(order)
  if (!qrCode) throw errors.upstream('PagBank não retornou QR Code Pix')

  await createPagamentoPendente({
    presente_id: presenteId,
    tipo: 'addon_jogo',
    transacao_id: order.id,
    valor: precoBrl,
    metodo: 'pix',
    status: 'pendente',
    pagbank_order: order as unknown as import('@/lib/db-types').Json,
  })

  return jsonOk({
    orderId: order.id,
    pixCopyPaste: qrCode.text,
    pixQrCodeUrl: qrCode.links.find((l) => l.rel === 'QRCODE.PNG')?.href ?? null,
    expiresAt: qrCode.expiration_date,
    amountBrl: precoBrl,
  })
})
