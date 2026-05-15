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

  // window.location.origin é seguro em useState lazy + client component.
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
      <article className="glass rounded-2xl p-6 flex flex-col gap-4">
        <header className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl" aria-hidden>{THEME_EMOJI[data.theme] ?? '💌'}</span>
              <h3 className="text-white font-semibold">
                {data.senderName} → {data.recipientName}
              </h3>
            </div>
            <p className="text-white/30 text-xs mt-1">
              Criado em {new Date(data.createdAt).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <button
            onClick={handleDelete}
            disabled={deleting}
            aria-label={confirming ? 'Confirmar exclusão' : 'Excluir projeto'}
            className={`text-xl flex-shrink-0 transition ${
              confirming ? 'text-red-400' : 'text-white/20 hover:text-red-400'
            } disabled:opacity-30`}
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
            className="flex-1 text-center text-sm border border-white/20 text-white/60 hover:text-white rounded-xl py-2 transition"
          >
            Ver
          </a>
          <button
            onClick={() => setShowShare(true)}
            className="flex-1 text-sm bg-pink-500/80 hover:bg-pink-500 text-white rounded-xl py-2 transition"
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
    <div className="bg-white/5 rounded-xl px-3 py-2">
      <p className="text-white/40 text-xs">{label}</p>
      <p className={`text-sm font-semibold mt-0.5 ${highlight ? 'text-pink-300' : 'text-white/80'}`}>
        {value}
      </p>
    </div>
  )
}
