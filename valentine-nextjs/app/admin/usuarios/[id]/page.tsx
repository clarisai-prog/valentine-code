import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface Props { params: Promise<{ id: string }> }

const universoEmoji: Record<string, string> = {
  romantico: '🌹', luxo: '💜', vintage: '📜', cosmos: '🌑', natureza: '🌿',
  gamer: '🎮', pet: '🐾', futebol: '⚽', anime: '🎌', musica: '🎵',
}

export default async function AdminUsuarioDetalhe({ params }: Props) {
  const { id } = await params
  const db = supabaseAdmin()

  const [profileRes, presentesRes, subsRes] = await Promise.all([
    db.from('profiles').select('*').eq('id', id).single(),
    db.from('presentes')
      .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
      .eq('usuario_id', id)
      .order('created_at', { ascending: false }),
    db.from('subscriptions')
      .select('id, status, plan_id, current_period_end, created_at')
      .eq('user_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (!profileRes.data) notFound()
  const profile = profileRes.data

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/usuarios" className="text-white/30 hover:text-white text-sm transition-colors">
          ← Usuários
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-white mb-1">{profile.email}</h1>
      <p className="text-white/30 text-sm mb-8">ID: {profile.id}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Role', value: profile.role },
          { label: 'Nome', value: profile.full_name ?? '—' },
          { label: 'Presentes', value: String(presentesRes.data?.length ?? 0) },
          { label: 'Cadastrado em', value: new Date(profile.created_at).toLocaleDateString('pt-BR') },
        ].map((s) => (
          <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-white/30 text-xs uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-white font-medium">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          Presentes ({presentesRes.data?.length ?? 0})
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
              {(presentesRes.data ?? []).map((p) => {
                const config = (p.config_universo as Record<string, unknown> | null) ?? {}
                const universo = (config.principal as string) ?? 'romantico'
                return (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-white">{p.nome_criador} → {p.nome_destinatario}</td>
                    <td className="px-4 py-3 text-white/50">{universoEmoji[universo] ?? '🎨'} {universo}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs
                        ${p.status_ativo ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                        {p.status_ativo ? 'ativo' : 'inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/30 text-xs">
                      {new Date(p.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/projetos/${p.id}`} className="text-xs text-white/30 hover:text-white transition-colors">ver →</Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {(presentesRes.data ?? []).length === 0 && (
            <p className="text-center text-white/20 py-6 text-sm">Nenhum presente.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          Assinaturas ({subsRes.data?.length ?? 0})
        </h2>
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3">Plano ID</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Período até</th>
                <th className="text-left px-4 py-3">Criada em</th>
              </tr>
            </thead>
            <tbody>
              {(subsRes.data ?? []).map((s) => (
                <tr key={s.id} className="border-b border-white/5">
                  <td className="px-4 py-3 text-white/50 font-mono text-xs">{s.plan_id}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs
                      ${s.status === 'active' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {s.current_period_end ? new Date(s.current_period_end).toLocaleDateString('pt-BR') : '—'}
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {new Date(s.created_at).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(subsRes.data ?? []).length === 0 && (
            <p className="text-center text-white/20 py-6 text-sm">Nenhuma assinatura.</p>
          )}
        </div>
      </section>
    </div>
  )
}
