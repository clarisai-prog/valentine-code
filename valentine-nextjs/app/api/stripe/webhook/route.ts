import { NextRequest, NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { getStripe } from '@/lib/stripe'
import { logger } from '@/lib/logger'
import {
  upsertSubscription,
  updateSubscriptionStatus,
  getSubscriptionByStripeId,
} from '@/lib/subscriptionRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
// Webhook precisa do body raw — desabilita bodyParser
export const dynamic = 'force-dynamic'

const log = logger.child({ route: 'stripe/webhook' })

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) {
    log.error('STRIPE_WEBHOOK_SECRET não configurado')
    return NextResponse.json({ error: 'Webhook não configurado' }, { status: 500 })
  }

  const sig = req.headers.get('stripe-signature')
  if (!sig) return NextResponse.json({ error: 'Assinatura ausente' }, { status: 400 })

  let event: Stripe.Event
  try {
    const body = await req.text()
    event = getStripe().webhooks.constructEvent(body, sig, secret)
  } catch (err) {
    log.warn('webhook_signature_failed', { err: (err as Error).message })
    return NextResponse.json({ error: 'Assinatura inválida' }, { status: 400 })
  }

  log.info('webhook_received', { type: event.type, id: event.id })

  try {
    await handleEvent(event)
  } catch (err) {
    log.error('webhook_handler_failed', { type: event.type, err: (err as Error).message })
    // Retorna 500 para que Stripe re-entregue o evento
    return NextResponse.json({ error: 'Falha ao processar evento' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}

async function handleEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      await handleCheckoutCompleted(session)
      break
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      await syncSubscription(sub)
      break
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      await updateSubscriptionStatus(sub.id, 'canceled', { canceled_at: new Date().toISOString() })
      break
    }
    case 'customer.subscription.paused': {
      const sub = event.data.object as Stripe.Subscription
      await updateSubscriptionStatus(sub.id, 'paused')
      break
    }
    case 'customer.subscription.resumed': {
      const sub = event.data.object as Stripe.Subscription
      await syncSubscription(sub)
      break
    }
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      if (invoice.subscription) {
        await updateSubscriptionStatus(invoice.subscription as string, 'past_due')
      }
      break
    }
    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice
      if (invoice.subscription) {
        const sub = await getStripe().subscriptions.retrieve(invoice.subscription as string)
        await syncSubscription(sub)
      }
      break
    }
    default:
      log.info('webhook_unhandled', { type: event.type })
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  const userId = session.metadata?.supabase_uid
  const planId = session.metadata?.plan_id
  if (!userId || !planId) {
    log.warn('checkout_missing_metadata', { sessionId: session.id })
    return
  }

  // Pagamento único (gift/one_time) — cria subscription manual
  if (session.mode === 'payment') {
    await upsertSubscription({
      user_id: userId,
      plan_id: planId,
      status: 'active',
      stripe_customer_id: session.customer as string,
      stripe_subscription_id: null,
      stripe_payment_intent_id: session.payment_intent as string,
      current_period_start: new Date().toISOString(),
      current_period_end: null,
      cancel_at_period_end: false,
      canceled_at: null,
      trial_end: null,
      metadata: { checkout_session_id: session.id },
    })
  }
  // Assinatura recorrente: o evento customer.subscription.created vai cuidar
}

async function syncSubscription(sub: Stripe.Subscription): Promise<void> {
  const userId = sub.metadata?.supabase_uid
  if (!userId) {
    // Tenta buscar pelo customer
    const { data: profile } = await supabaseAdmin()
      .from('profiles')
      .select('id')
      .eq('stripe_customer_id', sub.customer as string)
      .maybeSingle()
    if (!profile) {
      log.warn('sync_no_user', { customerId: sub.customer, subId: sub.id })
      return
    }
  }

  const resolvedUserId = userId ?? (await getUserIdByCustomer(sub.customer as string))
  if (!resolvedUserId) return

  const planId = sub.metadata?.plan_id ?? (await resolvePlanByPriceId(sub.items.data[0]?.price.id))
  if (!planId) {
    log.warn('sync_no_plan', { subId: sub.id })
    return
  }

  const existing = await getSubscriptionByStripeId(sub.id)

  await upsertSubscription({
    ...(existing ? { id: existing.id } : {}),
    user_id: resolvedUserId,
    plan_id: planId,
    status: sub.status as 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'paused',
    stripe_customer_id: sub.customer as string,
    stripe_subscription_id: sub.id,
    stripe_payment_intent_id: null,
    current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
    current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
    cancel_at_period_end: sub.cancel_at_period_end,
    canceled_at: sub.canceled_at ? new Date(sub.canceled_at * 1000).toISOString() : null,
    trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
    metadata: { stripe_status: sub.status },
  })
}

async function getUserIdByCustomer(customerId: string): Promise<string | null> {
  const { data } = await supabaseAdmin()
    .from('profiles')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle()
  return data?.id ?? null
}

async function resolvePlanByPriceId(priceId: string | undefined): Promise<string | null> {
  if (!priceId) return null
  const { data } = await supabaseAdmin()
    .from('plans')
    .select('id')
    .eq('stripe_price_id', priceId)
    .maybeSingle()
  return data?.id ?? null
}
