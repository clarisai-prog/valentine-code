import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.dashboard', async (_req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const [
    usersRes,
    projectsRes,
    publishedRes,
    draftRes,
    activeSubsRes,
    acceptancesRes,
    opensRes,
    recentRes,
  ] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('projects').select('*', { count: 'exact', head: true }),
    db.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    db.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
    db.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    db.from('project_acceptances').select('*', { count: 'exact', head: true }).eq('answer', 'yes'),
    db.from('analytics_events').select('*', { count: 'exact', head: true }).eq('event', 'open'),
    db.from('projects')
      .select('created_at, status')
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: true }),
  ])

  // últimos 10 projetos para tabela rápida
  const { data: latestProjects } = await db
    .from('projects')
    .select('id, slug, sender_name, recipient_name, theme, status, created_at')
    .order('created_at', { ascending: false })
    .limit(10)

  log.info('admin.dashboard.read')

  return jsonOk({
    kpis: {
      totalUsers: usersRes.count ?? 0,
      totalProjects: projectsRes.count ?? 0,
      publishedProjects: publishedRes.count ?? 0,
      draftProjects: draftRes.count ?? 0,
      activeSubscriptions: activeSubsRes.count ?? 0,
      totalAcceptances: acceptancesRes.count ?? 0,
      totalOpens: opensRes.count ?? 0,
    },
    recentProjects: recentRes.data ?? [],
    latestProjects: latestProjects ?? [],
  })
})
