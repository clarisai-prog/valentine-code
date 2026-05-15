import { NextRequest, NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { errors } from '@/lib/errors'
import { getStripe } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

export const POST = withApi('stripe/portal', async (_req: NextRequest) => {
  const user = await requireUser()

  const { data: profile, error } = await supabaseAdmin()
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single()

  if (error || !profile?.stripe_customer_id) {
    throw errors.badRequest('Nenhuma assinatura encontrada para este usuário')
  }

  const stripe = getStripe()
  const session = await stripe.billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${env.NEXT_PUBLIC_BASE_URL}/dashboard`,
  })

  return NextResponse.redirect(session.url, 303)
})
