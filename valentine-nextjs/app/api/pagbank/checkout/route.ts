import { NextRequest } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { errors } from '@/lib/errors'
import { createPixOrder, createCardOrder, extractPixQrCode } from '@/lib/pagbank'
import {
  getPresenteById,
  createPagamentoPendente,
  PLANO_PRECOS,
  JOGO_PRECOS,
} from '@/lib/presenteRepository'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const bodySchema = z.object({
  presenteId: z.string().uuid(),
  planoTipo: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  addJogo: z.boolean().default(false),
  metodo: z.enum(['pix', 'cartao']).default('pix'),
  taxId: z.string().min(11).max(14).transform((v) => v.replace(/\D/g, '')),
  cardId: z.string().optional(), // token PagBank.js — obrigatório se metodo=cartao
})

export const POST = withApi('pagbank/checkout', async (req: NextRequest) => {
  const user = await requireUser()
  const body = bodySchema.parse(await req.json())

  const presente = await getPresenteById(body.presenteId)
  if (!presente || presente.usuario_id !== user.id) {
    throw errors.notFound('Presente não encontrado')
  }
  if (presente.status_ativo) {
    throw errors.badRequest('Este presente já está ativo')
  }

  const precoPLano = PLANO_PRECOS[body.planoTipo]
  const precoJogo = body.addJogo ? JOGO_PRECOS[body.planoTipo] : 0
  const totalBrl = precoPLano + precoJogo
  const totalCents = Math.round(totalBrl * 100)

  const nomeItem = body.addJogo
    ? `Espaço AmOri — ${nomePlano(body.planoTipo)} + Jogo Temático`
    : `Espaço AmOri — ${nomePlano(body.planoTipo)}`

  const webhookUrl = `${env.NEXT_PUBLIC_BASE_URL}/api/pagbank/webhook`
  const referenceId = `presente-${body.presenteId}-${Date.now()}`

  if (body.metodo === 'cartao') {
    if (!body.cardId) throw errors.badRequest('cardId é obrigatório para pagamento com cartão')

    const order = await createCardOrder({
      referenceId,
      customerName: user.user_metadata?.full_name ?? user.email ?? 'Cliente',
      customerEmail: user.email!,
      customerTaxId: body.taxId,
      itemName: nomeItem,
      amountCents: totalCents,
      cardId: body.cardId,
      webhookUrl,
    })

    await createPagamentoPendente({
      presente_id: body.presenteId,
      tipo: 'plano',
      transacao_id: order.id,
      valor: totalBrl,
      metodo: 'cartao',
      status: 'pendente',
      pagbank_order: order as unknown as import('@/lib/db-types').Json,
    })

    return jsonOk({
      orderId: order.id,
      metodo: 'cartao',
      status: order.charges[0]?.status ?? 'WAITING',
      amountBrl: totalBrl,
    })
  }

  // Pix (padrão)
  const order = await createPixOrder({
    referenceId,
    customerName: user.user_metadata?.full_name ?? user.email ?? 'Cliente',
    customerEmail: user.email!,
    customerTaxId: body.taxId,
    itemName: nomeItem,
    amountCents: totalCents,
    webhookUrl,
    expirationMinutes: 60,
  })

  const qrCode = extractPixQrCode(order)
  if (!qrCode) throw errors.upstream('PagBank não retornou QR Code Pix')

  await createPagamentoPendente({
    presente_id: body.presenteId,
    tipo: 'plano',
    transacao_id: order.id,
    valor: totalBrl,
    metodo: 'pix',
    status: 'pendente',
    pagbank_order: order as unknown as import('@/lib/db-types').Json,
  })

  return jsonOk({
    orderId: order.id,
    metodo: 'pix',
    pixCopyPaste: qrCode.text,
    pixQrCodeUrl: qrCode.links.find((l) => l.rel === 'QRCODE.PNG')?.href ?? null,
    expiresAt: qrCode.expiration_date,
    amountBrl: totalBrl,
  })
})

function nomePlano(tipo: 1 | 2 | 3): string {
  return { 1: 'Essencial', 2: 'Universo', 3: 'Amor Eterno' }[tipo]
}
