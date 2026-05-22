import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import AdminProjectActions from '@/components/admin/AdminProjectActions'

export const dynamic = 'force-dynamic'

interface Props { params: Promise<{ id: string }> }

const themeEmoji: Record<string, string> = {
  rose: '🌹', purple: '💜', sepia: '📜', dark: '🌑', garden: '🌿',
}

export default async function AdminProjetoDetalhe({ params }: Props) {
  const { id } = await params
  const db = supabaseAdmin()

  const [projectRes, sectionsRes, acceptanceRes, analyticsRes] = await Promise.all([
    db.from('projects').select('*').eq('id', id).single(),
    db.from('project_sections').select('*').eq('project_id', id).order('order'),
    db.from('project_acceptances').select('*').eq('project_id', id).maybeSingle(),
    db.from('analytics_events').select('event, created_at').eq('project_id', id).order('created_at', { ascending: false }).limit(20),
  ])

  if (!projectRes.data) notFound()
  const project = projectRes.data

  let owner = null
  if (project.owner_id) {
    const { data } = await db.from('profiles').select('id, email, full_name').eq('id', project.owner_id).single()
    owner = data
  }

  const eventCounts = (analyticsRes.data ?? []).reduce<Record<string, number>>((acc, e) => {
    acc[e.event] = (acc[e.event] ?? 0) + 1
    return acc
  }, {})

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/projetos" className="text-white/30 hover:text-white text-sm transition-colors">
          ← Projetos
        </Link>
      </div>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">
            {project.sender_name} → {project.recipient_name}
          </h1>
          <p className="text-white/30 text-sm">
            {themeEmoji[project.theme]} {project.theme} · slug: <span className="font-mono">{project.slug}</span>
          </p>
        </div>
        <AdminProjectActions projectId={project.id} currentStatus={project.status} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Status', value: project.status },
          { label: 'Owner', value: owner?.email ?? 'anon' },
          { label: 'Aberturas', value: String(eventCounts['open'] ?? 0) },
          { label: 'Criado em', value: new Date(project.created_at).toLocaleDateString('pt-BR') },
        ].map((s) => (
          <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-white/30 text-xs uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-white font-medium text-sm">{s.value}</p>
          </div>
        ))}
      </div>

      {acceptanceRes.data && (
        <div className="bg-pink-500/10 border border-pink-500/20 rounded-xl p-5 mb-8">
          <p className="text-pink-300 font-semibold mb-1">
            Proposta {acceptanceRes.data.answer === 'yes' ? '❤️ Aceita' : '💔 Recusada'}
          </p>
          {acceptanceRes.data.message && (
            <p className="text-white/60 text-sm">&ldquo;{acceptanceRes.data.message}&rdquo;</p>
          )}
          <p className="text-white/20 text-xs mt-2">
            {new Date(acceptanceRes.data.answered_at).toLocaleString('pt-BR')}
          </p>
        </div>
      )}

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          Seções ({sectionsRes.data?.length ?? 0})
        </h2>
        <div className="flex flex-col gap-2">
          {(sectionsRes.data ?? []).map((s) => (
            <div key={s.id} className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-white/30 text-xs w-6 text-right">{s.order}</span>
              <span className="text-white text-sm font-mono">{s.type}</span>
            </div>
          ))}
          {(sectionsRes.data ?? []).length === 0 && (
            <p className="text-white/20 text-sm">Nenhuma seção configurada.</p>
          )}
        </div>
      </section>

      {project.relationship_date && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-8">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Data do relacionamento</p>
          <p className="text-white">{new Date(project.relationship_date).toLocaleDateString('pt-BR')}</p>
          {project.relationship_city && (
            <p className="text-white/40 text-sm">{project.relationship_city}</p>
          )}
        </div>
      )}
    </div>
  )
}
