import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface Kpi {
  label: string
  value: number
  sub?: string
}

function StatCard({ label, value, sub }: Kpi) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-5">
      <p className="text-white/40 text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className="text-3xl font-bold text-white">{value.toLocaleString('pt-BR')}</p>
      {sub && <p className="text-white/30 text-xs mt-1">{sub}</p>}
    </div>
  )
}

export default async function AdminDashboard() {
  const db = supabaseAdmin()

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const [
    { count: totalUsers },
    { count: totalProjects },
    { count: publishedProjects },
    { count: draftProjects },
    { count: activeSubscriptions },
    { count: totalAcceptances },
    { count: totalOpens },
    { data: latestProjects },
  ] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('projects').select('*', { count: 'exact', head: true }),
    db.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    db.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
    db.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    db.from('project_acceptances').select('*', { count: 'exact', head: true }).eq('answer', 'yes'),
    db.from('analytics_events').select('*', { count: 'exact', head: true }).eq('event', 'open'),
    db.from('projects')
      .select('id, slug, sender_name, recipient_name, theme, status, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const kpis: Kpi[] = [
    { label: 'Usuários', value: totalUsers ?? 0 },
    { label: 'Projetos', value: totalProjects ?? 0, sub: `${publishedProjects ?? 0} publicados · ${draftProjects ?? 0} rascunhos` },
    { label: 'Assinaturas ativas', value: activeSubscriptions ?? 0 },
    { label: 'Aberturas', value: totalOpens ?? 0 },
    { label: 'Propostas aceitas', value: totalAcceptances ?? 0 },
  ]

  const themeEmoji: Record<string, string> = {
    rose: '🌹', purple: '💜', sepia: '📜', dark: '🌑', garden: '🌿',
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
      <p className="text-white/30 text-sm mb-8">Visão geral da plataforma</p>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-10">
        {kpis.map((k) => <StatCard key={k.label} {...k} />)}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          Últimos projetos criados
        </h2>
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3">De → Para</th>
                <th className="text-left px-4 py-3">Tema</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Criado em</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {(latestProjects ?? []).map((p) => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-white">
                    {p.sender_name} → {p.recipient_name}
                  </td>
                  <td className="px-4 py-3 text-white/50">
                    {themeEmoji[p.theme] ?? '🎨'} {p.theme}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                      ${p.status === 'published' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-xs">
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={`/admin/projetos/${p.id}`}
                      className="text-xs text-white/30 hover:text-white transition-colors"
                    >
                      ver →
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(latestProjects ?? []).length === 0 && (
            <p className="text-center text-white/20 py-8 text-sm">Nenhum projeto ainda.</p>
          )}
        </div>
      </div>
    </div>
  )
}
