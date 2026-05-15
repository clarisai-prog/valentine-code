import 'server-only'
import { supabaseAdmin } from './supabase/admin'
import type { Json } from './db-types'

export interface PlanRow {
  id: string
  name: string
  plan_type: 'free' | 'pro' | 'gift'
  price_brl: number
  interval: 'free' | 'month' | 'year' | 'one_time'
  stripe_price_id: string | null
  project_limit: number
  themes_allowed: string[]
  features: Json
  active: boolean
}

export interface SubscriptionRow {
  id: string
  user_id: string
  plan_id: string
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'paused'
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  stripe_payment_intent_id: string | null
  current_period_start: string | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  canceled_at: string | null
  trial_end: string | null
  metadata: Json | null
  created_at: string
  updated_at: string
}

export interface UserPlanInfo {
  planId: string
  plan: PlanRow
  subscription: SubscriptionRow | null
  isActive: boolean
  projectLimit: number
  activeProjectCount: number
  canCreateProject: boolean
}

export async function getActivePlans(): Promise<PlanRow[]> {
  const { data, error } = await supabaseAdmin()
    .from('plans')
    .select('*')
    .eq('active', true)
    .order('price_brl', { ascending: true })
  if (error) throw error
  return data as PlanRow[]
}

export async function getPlanById(planId: string): Promise<PlanRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('plans')
    .select('*')
    .eq('id', planId)
    .maybeSingle()
  if (error) throw error
  return data as PlanRow | null
}

export async function getActiveSubscription(userId: string): Promise<SubscriptionRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .in('status', ['active', 'trialing'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data as SubscriptionRow | null
}

export async function getUserPlanInfo(userId: string): Promise<UserPlanInfo> {
  const sub = await getActiveSubscription(userId)
  const planId = sub?.plan_id ?? 'free'
  const plan = await getPlanById(planId)

  // fallback defensivo: free plan sempre existe no seed
  const resolvedPlan: PlanRow = plan ?? {
    id: 'free', name: 'Gratuito', plan_type: 'free', price_brl: 0,
    interval: 'free', stripe_price_id: null, project_limit: 1,
    themes_allowed: ['rose'], features: {}, active: true,
  }

  const { data: countData } = await supabaseAdmin().rpc('get_active_project_count', { p_user_id: userId })
  const activeProjectCount: number = countData ?? 0

  const canCreate = resolvedPlan.project_limit === -1 || activeProjectCount < resolvedPlan.project_limit

  return {
    planId,
    plan: resolvedPlan,
    subscription: sub,
    isActive: sub?.status === 'active' || sub?.status === 'trialing',
    projectLimit: resolvedPlan.project_limit,
    activeProjectCount,
    canCreateProject: canCreate,
  }
}

export async function upsertSubscription(
  data: Omit<SubscriptionRow, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<SubscriptionRow> {
  const { data: row, error } = await supabaseAdmin()
    .from('subscriptions')
    .upsert(data, { onConflict: 'stripe_subscription_id' })
    .select()
    .single()
  if (error) throw error
  return row as SubscriptionRow
}

export async function getSubscriptionByStripeId(stripeSubId: string): Promise<SubscriptionRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('subscriptions')
    .select('*')
    .eq('stripe_subscription_id', stripeSubId)
    .maybeSingle()
  if (error) throw error
  return data as SubscriptionRow | null
}

export async function updateSubscriptionStatus(
  stripeSubId: string,
  status: SubscriptionRow['status'],
  extra?: Omit<Partial<SubscriptionRow>, 'id' | 'created_at'>
): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('subscriptions')
    .update({ status, ...extra })
    .eq('stripe_subscription_id', stripeSubId)
  if (error) throw error
}

export async function getOrCreateStripeCustomerId(userId: string, email: string): Promise<string> {
  const { data: profile, error } = await supabaseAdmin()
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', userId)
    .single()
  if (error) throw error

  if (profile.stripe_customer_id) return profile.stripe_customer_id

  const { getStripe } = await import('./stripe')
  const customer = await getStripe().customers.create({ email, metadata: { supabase_uid: userId } })

  await supabaseAdmin()
    .from('profiles')
    .update({ stripe_customer_id: customer.id })
    .eq('id', userId)

  return customer.id
}
