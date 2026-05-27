import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface Kpi {
  label: string
  value: number | string
  sub?: string
  tooltip?: string
}

function StatCard({ label, value, sub, tooltip }: Kpi) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-5" title={tooltip}>
      <p className="text-white/40 text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className="text-3xl font-bold text-white">{typeof value === 'number' ? value.toLocaleString('pt-BR') : value}</p>
      {sub && <p className="text-white/30 text-xs mt-1">{sub}</p>}
    </div>
  )
}

const universoEmoji: Record<string, string> = {
  romantico: '🌹', luxo: '💜', vintage: '📜', cosmos: '🌑', natureza: '🌿',
  gamer: '🎮', pet: '🐾', futebol: '⚽', anime: '🎌', musica: '🎵',
}

export default async function AdminDashboard() {
  const db = supabaseAdmin()

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const [
    { count: totalUsers },
    { count: totalPresentes },
    { count: activePresentes },
    { count: inactivePresentes },
    { count: activeSubscriptions },
    { count: totalAcceptances },
    { data: latestPresentes },
  ] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('presentes').select('*', { count: 'exact', head: true }),
    db.from('presentes').select('*', { count: 'exact', head: true }).eq('status_ativo', true),
    db.from('presentes').select('*', { count: 'exact', head: true }).eq('status_ativo', false),
    db.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    db.from('propostas').select('*', { count: 'exact', head: true }).eq('resposta', 'sim'),
    db.from('presentes')
      .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const kpis: Kpi[] = [
    { label: 'Usuários', value: totalUsers ?? 0 },
    { label: 'Presentes', value: totalPresentes ?? 0, sub: `${activePresentes ?? 0} ativos · ${inactivePresentes ?? 0} inativos` },
    { label: 'Assinaturas ativas', value: activeSubscriptions ?? 0 },
    { label: 'Aberturas', value: '—', tooltip: 'Em desenvolvimento' },
    { label: 'Propostas aceitas', value: totalAcceptances ?? 0 },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
      <p className="text-white/30 text-sm mb-8">Visão geral da plataforma</p>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-10">
        {kpis.map((k) => <StatCard key={k.label} {...k} />)}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          Últimos presentes criados
        </h2>
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3">De → Para</th>
                <th className="text-left px-4 py-3">Universo</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Criado em</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {(latestPresentes ?? []).map((p) => {
                const config = (p.config_universo as Record<string, unknown> | null) ?? {}
                const universo = (config.principal as string) ?? 'romantico'
                return (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-white">
                      {p.nome_criador} → {p.nome_destinatario}
                    </td>
                    <td className="px-4 py-3 text-white/50">
                      {universoEmoji[universo] ?? '🎨'} {universo}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                        ${p.status_ativo ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                        {p.status_ativo ? 'ativo' : 'inativo'}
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
                )
              })}
            </tbody>
          </table>
          {(latestPresentes ?? []).length === 0 && (
            <p className="text-center text-white/20 py-8 text-sm">Nenhum presente ainda.</p>
          )}
        </div>
      </div>
    </div>
  )
}
