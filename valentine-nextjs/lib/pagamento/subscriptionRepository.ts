import 'server-only'
import { supabaseAdmin } from '../supabase/admin'
import type { Json } from '../db-types'

export interface PlanRow {
  id: string
  name: string
  plan_type: 'free' | 'pro' | 'gift'
  price_brl: number
  interval: 'free' | 'month' | 'year' | 'one_time' | null
  pagbank_plan_id: string | null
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
  pagbank_subscription_id: string | null
  pagbank_order_id: string | null
  pagbank_charge_id: string | null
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

  const resolvedPlan: PlanRow = plan ?? {
    id: 'free', name: 'Gratuito', plan_type: 'free', price_brl: 0,
    interval: 'free', pagbank_plan_id: null, project_limit: 1,
    themes_allowed: ['rose'], features: {}, active: true,
  }

  const { data: countData } = await supabaseAdmin()
    .rpc('get_active_project_count', { p_user_id: userId })
  const activeProjectCount: number = countData ?? 0

  const canCreate =
    resolvedPlan.project_limit === -1 || activeProjectCount < resolvedPlan.project_limit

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

export async function createPendingSubscription(data: {
  user_id: string
  plan_id: string
  pagbank_order_id?: string
  pagbank_subscription_id?: string
  pagbank_charge_id?: string
  metadata?: Json
}): Promise<SubscriptionRow> {
  const { data: row, error } = await supabaseAdmin()
    .from('subscriptions')
    .insert({
      user_id: data.user_id,
      plan_id: data.plan_id,
      status: 'incomplete',
      pagbank_order_id: data.pagbank_order_id ?? null,
      pagbank_subscription_id: data.pagbank_subscription_id ?? null,
      pagbank_charge_id: data.pagbank_charge_id ?? null,
      metadata: data.metadata ?? null,
    })
    .select()
    .single()
  if (error) throw error
  return row as SubscriptionRow
}

export async function activateSubscriptionByOrderId(
  pagbankOrderId: string,
  extra?: { pagbank_charge_id?: string; current_period_end?: string }
): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('subscriptions')
    .update({
      status: 'active',
      pagbank_charge_id: extra?.pagbank_charge_id ?? null,
      current_period_start: new Date().toISOString(),
      current_period_end: extra?.current_period_end ?? null,
    })
    .eq('pagbank_order_id', pagbankOrderId)
  if (error) throw error
}

export async function updateSubscriptionByPagBankId(
  pagbankSubId: string,
  status: SubscriptionRow['status'],
  extra?: Omit<Partial<SubscriptionRow>, 'id' | 'created_at'>
): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('subscriptions')
    .update({ status, ...extra })
    .eq('pagbank_subscription_id', pagbankSubId)
  if (error) throw error
}

export async function getSubscriptionByOrderId(
  pagbankOrderId: string
): Promise<SubscriptionRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('subscriptions')
    .select('*')
    .eq('pagbank_order_id', pagbankOrderId)
    .maybeSingle()
  if (error) throw error
  return data as SubscriptionRow | null
}
