import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import AdminProjectActions from '@/components/admin/AdminProjectActions'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from '@/components/admin/ui/AdminTable'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface Props { params: Promise<{ id: string }> }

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

  const infoCards = [
    { label: 'Status', value: presente.status_ativo ? 'ativo' : 'inativo' },
    { label: 'Owner', value: owner?.email ?? 'anon' },
    { label: 'Seções', value: String(sectionCount) },
    { label: 'Criado em', value: new Date(presente.created_at).toLocaleDateString('pt-BR') },
  ]

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/projetos"
          className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] text-sm transition-colors"
        >
          <ArrowLeft size={14} /> Projetos
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">
            {presente.nome_criador} → {presente.nome_destinatario}
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm">
            <span className="capitalize">{universo}</span>
            {' · '}
            link: <span className="font-mono">{presente.link_hash}</span>
          </p>
        </div>
        <AdminProjectActions
          projectId={presente.id}
          currentStatus={presente.status_ativo ? 'published' : 'draft'}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {infoCards.map((s) => (
          <div key={s.label} className="glass rounded-xl p-4">
            <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1">{s.label}</p>
            <p className="text-[var(--color-text)] font-medium text-sm">{s.value}</p>
          </div>
        ))}
      </div>

      {propostasRes.data && (
        <div className="bg-[rgba(212,115,126,0.10)] border border-[rgba(212,115,126,0.20)] rounded-xl p-5 mb-8">
          <p className="text-[var(--ori-rose-primary)] font-semibold mb-1">
            Proposta{' '}
            {propostasRes.data.resposta === 'sim'
              ? '❤️ Aceita'
              : propostasRes.data.resposta === 'nao'
                ? '💔 Recusada'
                : '⏳ Pendente'}
          </p>
          <p className="text-[var(--color-text-variant)] text-sm">
            <code>{propostasRes.data.pergunta}</code>
          </p>
          {propostasRes.data.respondida_em && (
            <p className="text-[var(--color-text-muted)] text-xs mt-2">
              {new Date(propostasRes.data.respondida_em).toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      )}

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-3">
          Seções ({sectionCount})
        </h2>
        <div className="flex flex-col gap-2">
          {(fotosRes.data ?? []).map((s) => (
            <div key={s.id} className="glass rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-[var(--color-text-muted)] text-xs w-6 text-right">{s.ordem}</span>
              <span className="text-[var(--color-text)] text-sm font-mono">foto: {s.tipo}</span>
            </div>
          ))}
          {(playlistRes.data ?? []).map((s) => (
            <div key={s.id} className="glass rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-[var(--color-text-muted)] text-xs w-6 text-right">{s.ordem}</span>
              <span className="text-[var(--color-text)] text-sm font-mono">playlist item</span>
            </div>
          ))}
          {(linhaTempoRes.data ?? []).map((s) => (
            <div key={s.id} className="glass rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-[var(--color-text-muted)] text-xs w-6 text-right">{s.ordem}</span>
              <span className="text-[var(--color-text)] text-sm font-mono">linha_tempo: {s.titulo_evento}</span>
            </div>
          ))}
          {(conquistasRes.data ?? []).map((s) => (
            <div key={s.id} className="glass rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-[var(--color-text)] text-sm font-mono">conquista: {s.titulo_conquista}</span>
            </div>
          ))}
          {propostasRes.data && (
            <div className="glass rounded-lg px-4 py-3 flex items-center gap-3">
              <span className="text-[var(--color-text)] text-sm font-mono">proposta: {propostasRes.data.pergunta}</span>
            </div>
          )}
          {sectionCount === 0 && (
            <p className="text-[var(--color-text-muted)] text-sm">Nenhuma seção configurada.</p>
          )}
        </div>
      </section>

      {presente.marco_zero_data && (
        <div className="glass rounded-xl p-4 mb-8">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1">Marco zero</p>
          <p className="text-[var(--color-text)]">{new Date(presente.marco_zero_data).toLocaleDateString('pt-BR')}</p>
          {presente.metadados_casal && (
            <p className="text-[var(--color-text-variant)] text-sm">
              {(presente.metadados_casal as Record<string, string>)?.cidade_encontro ?? ''}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
