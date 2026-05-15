import { NextRequest } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { errors } from '@/lib/errors'
import { createPixOrder, extractPixQrCode } from '@/lib/pagbank'
import { getPlanById, createPendingSubscription } from '@/lib/subscriptionRepository'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const bodySchema = z.object({
  planId: z.string().min(1),
  // CPF obrigatório para API do PagBank
  taxId: z
    .string()
    .min(11)
    .max(14)
    .transform((v) => v.replace(/\D/g, '')),
})

export const POST = withApi('pagbank/checkout', async (req: NextRequest) => {
  const user = await requireUser()
  const { planId, taxId } = bodySchema.parse(await req.json())

  const plan = await getPlanById(planId)
  if (!plan || plan.plan_type === 'free') throw errors.badRequest('Plano inválido para checkout')

  const webhookUrl = `${env.NEXT_PUBLIC_BASE_URL}/api/pagbank/webhook`
  const referenceId = `${user.id}-${planId}-${Date.now()}`

  // Pagamento único (gift) → Pix
  if (plan.interval === 'one_time' || plan.interval === null) {
    const order = await createPixOrder({
      referenceId,
      customerName: user.user_metadata?.full_name ?? user.email ?? 'Cliente',
      customerEmail: user.email!,
      customerTaxId: taxId,
      itemName: plan.name,
      amountCents: Math.round(plan.price_brl * 100),
      webhookUrl,
      expirationMinutes: 60,
    })

    const qrCode = extractPixQrCode(order)
    if (!qrCode) throw errors.upstream('PagBank não retornou QR Code Pix')

    // Registra assinatura pendente para ser ativada pelo webhook
    await createPendingSubscription({
      user_id: user.id,
      plan_id: planId,
      pagbank_order_id: order.id,
      metadata: { reference_id: referenceId },
    })

    return jsonOk({
      orderId: order.id,
      pixCopyPaste: qrCode.text,
      pixQrCodeUrl: qrCode.links.find((l) => l.rel === 'QRCODE.PNG')?.href ?? null,
      expiresAt: qrCode.expiration_date,
      amountBrl: plan.price_brl,
    })
  }

  // Assinatura recorrente → requer cartão (tokenizado via PagBank.js)
  // O front-end deve tokenizar o cartão e enviar o card_id separadamente.
  // Por ora retorna instrução para o cliente usar o endpoint dedicado.
  throw errors.notImplemented(
    'Assinatura recorrente requer tokenização de cartão. Use /api/pagbank/checkout/subscription'
  )
})
