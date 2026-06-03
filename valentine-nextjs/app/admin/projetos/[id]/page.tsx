import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import AdminProjectActions from '@/components/admin/AdminProjectActions'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import { AdminButton } from '@/components/admin/ui/AdminButton'
import { ArrowLeft, ExternalLink, Calendar, User, Layers, Heart, HelpCircle, Microscope } from 'lucide-react'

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
    {
      label: 'Status',
      value: presente.status_ativo ? 'Ativo' : 'Inativo',
      icon: Layers,
      color: presente.status_ativo ? '#2A8B7A' : '#C94A4A',
    },
    {
      label: 'Criador',
      value: owner?.email ?? 'Anônimo',
      icon: User,
      color: 'var(--ori-rose-primary)',
    },
    {
      label: 'Seções',
      value: `${sectionCount} configuradas`,
      icon: Layers,
      color: '#8B7CB3',
    },
    {
      label: 'Criado em',
      value: new Date(presente.created_at).toLocaleDateString('pt-BR'),
      icon: Calendar,
      color: '#B8860B',
    },
  ]

  const sections = [
    ...(fotosRes.data ?? []).map((s) => ({ type: 'foto', label: `Foto: ${s.tipo}`, ordem: s.ordem })),
    ...(playlistRes.data ?? []).map((s) => ({ type: 'playlist', label: 'Música', ordem: s.ordem })),
    ...(linhaTempoRes.data ?? []).map((s) => ({ type: 'timeline', label: `Linha do tempo: ${s.titulo_evento}`, ordem: s.ordem })),
    ...(conquistasRes.data ?? []).map((s) => ({ type: 'conquista', label: `Conquista: ${s.titulo_conquista}`, ordem: null })),
    ...(propostasRes.data ? [{ type: 'proposta', label: `Proposta: ${propostasRes.data.pergunta}`, ordem: null }] : []),
  ].sort((a, b) => (a.ordem ?? 999) - (b.ordem ?? 999))

  const sectionIcon = (type: string) => {
    switch (type) {
      case 'foto': return '📷'
      case 'playlist': return '🎵'
      case 'timeline': return '📅'
      case 'conquista': return '🏆'
      case 'proposta': return '💍'
      default: return '📄'
    }
  }

  const propostaColor = propostasRes.data?.resposta === 'sim'
    ? 'border-[#2A8B7A] bg-[rgba(42,139,122,0.08)]'
    : propostasRes.data?.resposta === 'nao'
      ? 'border-[#C94A4A] bg-[rgba(201,74,74,0.08)]'
      : 'border-[#B8860B] bg-[rgba(184,134,11,0.08)]'

  const propostaLabel = propostasRes.data?.resposta === 'sim'
    ? 'Aceita'
    : propostasRes.data?.resposta === 'nao'
      ? 'Recusada'
      : 'Pendente'

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/projetos"
          className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] text-sm transition-colors"
        >
          <ArrowLeft size={14} /> Projetos
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">
            {presente.nome_criador} → {presente.nome_destinatario}
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm flex items-center gap-2 flex-wrap">
            <span className="capitalize">{universo}</span>
            <span>·</span>
            <span className="font-mono text-xs">{presente.link_hash ?? 'sem link'}</span>
            <span>·</span>
            <span className="font-mono text-xs">
              código:{' '}
              <span className="text-[var(--color-text)]">
                {presente.codigo_protecao ?? 'sem código'}
              </span>
            </span>
            {presente.link_hash && (
              <AdminButton
                href={`/p/${presente.link_hash}`}
                variant="ghost"
                size="sm"
                className="inline-flex"
              >
                <ExternalLink size={12} className="mr-1" />
                Ver presente
              </AdminButton>
            )}
            <AdminButton
              href={`/admin/projetos/${presente.id}/inspecionar`}
              variant="ghost"
              size="sm"
              className="inline-flex"
            >
              <Microscope size={12} className="mr-1" />
              Inspecionar dados
            </AdminButton>
          </p>
        </div>
        <AdminProjectActions
          projectId={presente.id}
          currentStatus={presente.status_ativo ? 'published' : 'draft'}
        />
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {infoCards.map((s) => {
          const Icon = s.icon
          return (
            <div
              key={s.label}
              className="glass rounded-xl p-4 border-l-[3px]"
              style={{ borderLeftColor: s.color }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Icon size={14} style={{ color: s.color }} />
                <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-wider">{s.label}</p>
              </div>
              <p className="text-[var(--color-text)] font-medium text-sm">{s.value}</p>
            </div>
          )
        })}
      </div>

      {/* Proposta */}
      {propostasRes.data && (
        <div className={`rounded-xl p-5 mb-8 border ${propostaColor}`}>
          <div className="flex items-center gap-2 mb-2">
            <Heart size={16} className="text-[var(--ori-rose-primary)]" />
            <p className="text-[var(--color-text)] font-semibold text-sm">Proposta</p>
            <AdminBadge variant={propostasRes.data.resposta === 'sim' ? 'approved' : propostasRes.data.resposta === 'nao' ? 'failed' : 'pending'}>
              {propostaLabel}
            </AdminBadge>
          </div>
          <p className="text-[var(--color-text-variant)] text-sm italic">
            &ldquo;{propostasRes.data.pergunta}&rdquo;
          </p>
          {propostasRes.data.respondida_em && (
            <p className="text-[var(--color-text-muted)] text-xs mt-2">
              Respondida em {new Date(propostasRes.data.respondida_em).toLocaleString('pt-BR')}
            </p>
          )}
        </div>
      )}

      {/* Timeline de Seções */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-4">
          Seções ({sectionCount})
        </h2>
        {sections.length > 0 ? (
          <div className="relative pl-4">
            <div className="absolute left-[11px] top-2 bottom-2 w-px bg-[var(--ori-border)]" />
            <div className="flex flex-col gap-3">
              {sections.map((s, i) => (
                <div key={i} className="flex items-start gap-3 relative">
                  <div className="w-[22px] h-[22px] rounded-full bg-[var(--color-surface)] border border-[var(--ori-border)] flex items-center justify-center shrink-0 z-10 text-xs">
                    {sectionIcon(s.type)}
                  </div>
                  <div className="glass rounded-lg px-4 py-2.5 flex-1">
                    <p className="text-[var(--color-text)] text-sm">{s.label}</p>
                    {s.ordem !== null && (
                      <p className="text-[var(--color-text-muted)] text-[10px] mt-0.5">Ordem {s.ordem}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="glass rounded-xl p-6 text-center">
            <HelpCircle size={24} className="text-[var(--color-text-muted)] mx-auto mb-2" />
            <p className="text-[var(--color-text-muted)] text-sm">Nenhuma seção configurada ainda.</p>
            <p className="text-[var(--color-text-variant)] text-xs mt-1">
              O usuário ainda não adicionou fotos, músicas ou outros conteúdos.
            </p>
          </div>
        )}
      </section>

      {/* Marco zero */}
      {presente.marco_zero_data && (
        <div className="glass rounded-xl p-4 mb-8 border-l-[3px] border-l-[#D18A9E]">
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={14} className="text-[#D18A9E]" />
            <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-wider">Marco zero</p>
          </div>
          <p className="text-[var(--color-text)] font-medium">
            {new Date(presente.marco_zero_data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          {presente.metadados_casal && (
            <p className="text-[var(--color-text-variant)] text-sm mt-1">
              {(presente.metadados_casal as Record<string, string>)?.cidade_encontro
                ? `Cidade do encontro: ${(presente.metadados_casal as Record<string, string>).cidade_encontro}`
                : ''}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
