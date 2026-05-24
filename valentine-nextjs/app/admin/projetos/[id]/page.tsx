import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import AdminProjectActions from '@/components/admin/AdminProjectActions'

export const dynamic = 'force-dynamic'

interface Props { params: Promise<{ id: string }> }

const universoEmoji: Record<string, string> = {
  romantico: '🌹', luxo: '💜', vintage: '📜', cosmos: '🌑', natureza: '🌿',
  gamer: '🎮', pet: '🐾', futebol: '⚽', anime: '🎌', musica: '🎵',
}

export default async function AdminProjetoDetalhe({ params }: Props) {
  const { id } = await params
  const db = supabaseAdmin()

  const [presenteRes, fotosRes, playlistRes, linhaTempoRes, conquistasRes, propostasRes] = await Promise.all([
    db.from('presentes').select('*').eq('id', id).single(),
    db.from('fotos').select('*').eq('presente_id', id).order('ordem'),
    db.from('playlist_items').select('*').eq('presente_id', id).order('ordem'),
    db.from('linha_tempo').select('*').eq('presente_id', id).order('ordem'),
    db.from('conquistas').select('*').eq('presente_id', id),
    db.from('propostas').select('*').eq('presente_id', id).maybeSingle(),
  ])

  if (!presenteRes.data) notFound()
  const presente = presenteRes.data
  const config = (presente.config_universo as Record<string, unknown> | null) ?? {}
  const universo = (config.principal as string) ?? 'romantico'

  let owner = null
  if (presente.usuario_id) {
    const { data } = await db.from('profiles').select('id, email, full_name').eq('id', presente.usuario_id).single()
    owner = data
  }

  const sectionCount =
    (fotosRes.data?.length ?? 0) +
    (playlistRes.data?.length ?? 0) +
    (linhaTempoRes.data?.length ?? 0) +
    (conquistasRes.data?.length ?? 0) +
    (propostasRes.data ? 1 : 0)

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
            {presente.nome_criador} → {presente.nome_destinatario}
          </h1>
          <p className="text-white/30 text-sm">
            {universoEmoji[universo]} {universo} · link: <span className="font-mono">{presente.link_hash}</span>
          </p>
        </div>
        <AdminProjectActions projectId={presente.id} currentStatus={presente.status_ativo ? 'published' : 'draft'} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Status', value: presente.status_ativo ? 'ativo' : 'inativo' },
          { label: 'Owner', value: owner?.email ?? 'anon' },
          { label: 'Seções', value: String(sectionCount) },
          { label: 'Criado em', value: new Date(presente.created_at).toLocaleDateString('pt-BR') },
        ].map((s) => (
          <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-white/30 text-xs uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-white font-medium text-sm">{s.value}</p>
          </div>
        ))}
      </div>

      {propostasRes.data && (
        <div className="bg-pink-500/10 border border-pink-500/20 rounded-xl p-5 mb-8">
          <p className="text-pink-300 font-semibold mb-1">
            Proposta {propostasRes.data.resposta === 'sim' ? '❤️ Aceita' : propostasRes.data.resposta === 'nao' ? '💔 Recusada' : '⏳ Pendente'}
          </p>
          <p className="text-white/60 text-sm"><code>{propostasRes.data.pergunta}</code></p>
          {propostasRes.data.respondida_em && (
            <p className="text-white/20 text-xs mt-2">
              {new Date(propostasRes.data.respondida_em).toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      )}

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          Seções ({sectionCount})
        </h2>
        <div className="flex flex-col gap-2">
          {(fotosRes.data ?? []).map((s) => (
            <div key={s.id} className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-white/30 text-xs w-6 text-right">{s.ordem}</span>
              <span className="text-white text-sm font-mono">foto: {s.tipo}</span>
            </div>
          ))}
          {(playlistRes.data ?? []).map((s) => (
            <div key={s.id} className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-white/30 text-xs w-6 text-right">{s.ordem}</span>
              <span className="text-white text-sm font-mono">playlist item</span>
            </div>
          ))}
          {(linhaTempoRes.data ?? []).map((s) => (
            <div key={s.id} className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-white/30 text-xs w-6 text-right">{s.ordem}</span>
              <span className="text-white text-sm font-mono">linha_tempo: {s.titulo_evento}</span>
            </div>
          ))}
          {(conquistasRes.data ?? []).map((s) => (
            <div key={s.id} className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-white text-sm font-mono">conquista: {s.titulo_conquista}</span>
            </div>
          ))}
          {propostasRes.data && (
            <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-white text-sm font-mono">proposta: {propostasRes.data.pergunta}</span>
            </div>
          )}
          {sectionCount === 0 && (
            <p className="text-white/20 text-sm">Nenhuma seção configurada.</p>
          )}
        </div>
      </section>

      {presente.marco_zero_data && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-8">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Marco zero</p>
          <p className="text-white">{new Date(presente.marco_zero_data).toLocaleDateString('pt-BR')}</p>
          {presente.metadados_casal && (
            <p className="text-white/40 text-sm">{(presente.metadados_casal as Record<string, string>)?.cidade_encontro ?? ''}</p>
          )}
        </div>
      )}
    </div>
  )
}
