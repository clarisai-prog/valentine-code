import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.pagamentos.list', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const statusFilter = searchParams.get('status') ?? ''
  const page = Math.max(1, Number(searchParams.get('page') ?? 1))
  const limit = 50
  const offset = (page - 1) * limit

  let query = db
    .from('subscriptions')
    .select('id, user_id, plan_id, status, pagbank_order_id, current_period_start, current_period_end, created_at, canceled_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (statusFilter) query = query.eq('status', statusFilter as 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'paused')

  const { data: subs, count, error } = await query
  if (error) throw error

  // Enriquecer com email do usuário e nome do plano
  const userIds = [...new Set((subs ?? []).map((s) => s.user_id))]
  const planIds = [...new Set((subs ?? []).map((s) => s.plan_id))]

  const [usersRes, plansRes] = await Promise.all([
    userIds.length > 0
      ? db.from('profiles').select('id, email').in('id', userIds)
      : Promise.resolve({ data: [] }),
    planIds.length > 0
      ? db.from('plans').select('id, name, price_brl, interval').in('id', planIds)
      : Promise.resolve({ data: [] }),
  ])

  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u.email]))
  const planMap = new Map((plansRes.data ?? []).map((p) => [p.id, p]))

  const rows = (subs ?? []).map((s) => ({
    ...s,
    userEmail: userMap.get(s.user_id) ?? null,
    plan: planMap.get(s.plan_id) ?? null,
  }))

  // MRR simples: soma dos preços mensais das assinaturas ativas
  const { data: activeSubs } = await db
    .from('subscriptions')
    .select('plan_id')
    .eq('status', 'active')

  const activePlanIds = [...new Set((activeSubs ?? []).map((s) => s.plan_id))]
  const { data: activePlans } = activePlanIds.length > 0
    ? await db.from('plans').select('id, price_brl, interval').in('id', activePlanIds)
    : { data: [] }

  const mrr = (activePlans ?? []).reduce((acc, p) => {
    const count = (activeSubs ?? []).filter((s) => s.plan_id === p.id).length
    const monthly = p.interval === 'year' ? (p.price_brl ?? 0) / 12 : (p.price_brl ?? 0)
    return acc + count * monthly
  }, 0)

  log.info('admin.pagamentos.list', { count, mrr })
  return jsonOk({ data: rows, total: count ?? 0, page, limit, mrr })
})
