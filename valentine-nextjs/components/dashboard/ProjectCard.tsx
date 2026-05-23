'use client'

import { useState } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'
import ShareSheet from './ShareSheet'

interface ProjectCardData {
  slug: string
  senderName: string
  recipientName: string
  theme: string
  createdAt: string
  media: { photos: string[]; songs: { title: string; artist?: string; url: string }[] }
  accepted: boolean
  lovedSongsCount: number
  quizResponsesCount: number
}

interface Props {
  data: ProjectCardData
  onRefresh: () => void
}

const THEME_EMOJI: Record<string, string> = {
  rose: '🌹', purple: '💜', sepia: '🍂', dark: '🌙', garden: '🌸',
}

export default function ProjectCard({ data, onRefresh }: Props) {
  const [showShare, setShowShare] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const [origin] = useState(() => (typeof window === 'undefined' ? '' : window.location.origin))
  const url = `${origin}/p/${data.slug}`

  async function handleDelete() {
    if (!confirming) {
      setConfirming(true)
      window.setTimeout(() => setConfirming(false), 3500)
      return
    }
    setDeleting(true)
    try {
      await apiFetch(`/api/projects/${encodeURIComponent(data.slug)}`, { method: 'DELETE' })
      onRefresh()
    } catch (err) {
      alert((err as ApiClientError).message ?? 'Erro ao excluir')
    } finally {
      setDeleting(false)
      setConfirming(false)
    }
  }

  return (
    <>
      <article
        className="rounded-2xl p-6 flex flex-col gap-4"
        style={{
          backgroundColor: 'var(--wiz-card)',
          border: '1px solid var(--wiz-border)',
          boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
        }}
      >
        <header className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl" aria-hidden>{THEME_EMOJI[data.theme] ?? '💌'}</span>
              <h3 className="font-semibold" style={{ color: 'var(--wiz-text)' }}>
                {data.senderName} → {data.recipientName}
              </h3>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--wiz-muted)' }}>
              Criado em {new Date(data.createdAt).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <button
            onClick={handleDelete}
            disabled={deleting}
            aria-label={confirming ? 'Confirmar exclusão' : 'Excluir projeto'}
            className="text-xl flex-shrink-0 transition disabled:opacity-30"
            style={{ color: confirming ? '#EF4444' : 'var(--wiz-border)' }}
          >
            {deleting ? '...' : confirming ? '!' : '×'}
          </button>
        </header>

        <div className="grid grid-cols-2 gap-3">
          <Stat label="Resposta" value={data.accepted ? 'Aceitou ✓' : 'Aguardando'} highlight={data.accepted} />
          <Stat label="Músicas amadas" value={String(data.lovedSongsCount)} highlight={data.lovedSongsCount > 0} />
          <Stat label="Quiz" value={String(data.quizResponsesCount)} />
          <Stat label="Tema" value={(data.theme[0]?.toUpperCase() ?? '') + data.theme.slice(1)} />
        </div>

        <div className="flex gap-2">
          <a
            href={`/p/${data.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center text-sm rounded-xl py-2.5 border transition hover:opacity-80"
            style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
          >
            Ver
          </a>
          <button
            onClick={() => setShowShare(true)}
            className="flex-1 text-sm rounded-xl py-2.5 text-white transition hover:-translate-y-0.5"
            style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 12px rgba(201,122,142,0.30)' }}
          >
            Compartilhar
          </button>
        </div>
      </article>

      {showShare && (
        <ShareSheet
          url={url}
          recipientName={data.recipientName}
          onClose={() => setShowShare(false)}
        />
      )}
    </>
  )
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className="rounded-xl px-3 py-2"
      style={{
        backgroundColor: highlight ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
        border: `1px solid ${highlight ? 'var(--wiz-rose)' : 'var(--wiz-border)'}`,
      }}
    >
      <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{label}</p>
      <p className="text-sm font-semibold mt-0.5" style={{ color: highlight ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>
        {value}
      </p>
    </div>
  )
}
