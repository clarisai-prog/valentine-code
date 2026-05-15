import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { errors } from '@/lib/errors'
import { getStripe } from '@/lib/stripe'
import { getPlanById, getOrCreateStripeCustomerId } from '@/lib/subscriptionRepository'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const bodySchema = z.object({
  planId: z.string().min(1),
  successPath: z.string().default('/dashboard?upgraded=1'),
  cancelPath: z.string().default('/pricing'),
})

export const POST = withApi('stripe/checkout', async (req: NextRequest) => {
  const user = await requireUser()
  const body = bodySchema.parse(await req.json())

  const plan = await getPlanById(body.planId)
  if (!plan || plan.plan_type === 'free') throw errors.badRequest('Plano inválido para checkout')
  if (!plan.stripe_price_id) throw errors.badRequest('Plano ainda não configurado no Stripe')

  const customerId = await getOrCreateStripeCustomerId(user.id, user.email!)
  const stripe = getStripe()
  const base = env.NEXT_PUBLIC_BASE_URL

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: plan.interval === 'one_time' ? 'payment' : 'subscription',
    line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
    success_url: `${base}${body.successPath}`,
    cancel_url: `${base}${body.cancelPath}`,
    metadata: { supabase_uid: user.id, plan_id: plan.id },
    ...(plan.interval !== 'one_time' && {
      subscription_data: { metadata: { supabase_uid: user.id, plan_id: plan.id } },
    }),
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
  })

  if (!session.url) throw errors.upstream('Stripe não retornou URL de checkout')
  return NextResponse.redirect(session.url, 303)
})
