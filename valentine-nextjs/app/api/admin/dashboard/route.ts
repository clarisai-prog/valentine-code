import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.dashboard', async (_req, { log }) => {
  const admin = await requireAdmin()
  enforceRateLimit(`admin-dashboard-${admin.id}`, 30, 60_000)
  const db = supabaseAdmin()

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const [
    usersRes,
    presentesRes,
    activePresentesRes,
    inactivePresentesRes,
    propostasRes,
    recentRes,
  ] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('presentes').select('*', { count: 'exact', head: true }),
    db.from('presentes').select('*', { count: 'exact', head: true }).eq('status_ativo', true),
    db.from('presentes').select('*', { count: 'exact', head: true }).eq('status_ativo', false),
    db.from('propostas').select('*', { count: 'exact', head: true }).eq('resposta', 'sim'),
    db.from('presentes')
      .select('created_at, status_ativo')
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: true }),
  ])

  if (usersRes.error) throw usersRes.error
  if (presentesRes.error) throw presentesRes.error
  if (activePresentesRes.error) throw activePresentesRes.error
  if (inactivePresentesRes.error) throw inactivePresentesRes.error
  if (propostasRes.error) throw propostasRes.error
  if (recentRes.error) throw recentRes.error

  // últimos 10 presentes para tabela rápida
  const { data: latestPresentes } = await db
    .from('presentes')
    .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
    .order('created_at', { ascending: false })
    .limit(10)

  log.info('admin.dashboard.read')

  return jsonOk({
    kpis: {
      totalUsers: usersRes.count ?? 0,
      totalPresentes: presentesRes.count ?? 0,
      activePresentes: activePresentesRes.count ?? 0,
      inactivePresentes: inactivePresentesRes.count ?? 0,
      totalAcceptances: propostasRes.count ?? 0,
      totalOpens: 0, // analytics_events descartado
    },
    recentPresentes: recentRes.data ?? [],
    latestPresentes: latestPresentes ?? [],
  })
})
