'use client'

import { useState } from 'react'
import { ProjectSummary } from '@/hooks/useProjects'
import { formatTime } from '@/lib/utils'
import ShareSheet from './ShareSheet'

interface Props {
  data: ProjectSummary
  onRemove: (slug: string) => void
}

export default function ProjectCard({ data, onRemove }: Props) {
  const [showShare, setShowShare] = useState(false)
  const { project, analytics, accepted, lovedSongsCount, quizResponsesCount } = data

  if (!project) {
    return (
      <div className="glass rounded-2xl p-5 flex items-center justify-between">
        <p className="text-white/40 text-sm">Projeto não encontrado: <code className="text-pink-300">{data.slug}</code></p>
        <button onClick={() => onRemove(data.slug)} className="text-white/30 hover:text-red-400 text-lg transition">×</button>
      </div>
    )
  }

  const url = typeof window !== 'undefined'
    ? `${window.location.origin}/p/${project.slug}`
    : `/p/${project.slug}`

  const themeEmoji: Record<string, string> = {
    rose: '🌹', purple: '💜', sepia: '🍂', dark: '🌙', garden: '🌸'
  }

  return (
    <>
      <div className="glass rounded-2xl p-6 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{themeEmoji[project.theme] ?? '💌'}</span>
              <h3 className="text-white font-semibold">{project.senderName} → {project.recipientName}</h3>
            </div>
            <p className="text-white/30 text-xs mt-1">
              Criado em {new Date(project.createdAt).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <button onClick={() => onRemove(project.slug)} className="text-white/20 hover:text-red-400 text-xl transition flex-shrink-0">×</button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <StatMini
            emoji={analytics?.openedAt ? '👀' : '💭'}
            label="Visualizou"
            value={analytics?.openedAt ? 'Sim ✓' : 'Ainda não'}
            positive={!!analytics?.openedAt}
          />
          <StatMini
            emoji={accepted ? '❤️' : '🤍'}
            label="Resposta"
            value={accepted ? 'ACEITOU!' : 'Aguardando'}
            positive={accepted}
          />
          <StatMini
            emoji="⏱"
            label="Tempo"
            value={analytics?.timeSpentSeconds ? formatTime(analytics.timeSpentSeconds) : '--:--'}
          />
          <StatMini
            emoji="🎵"
            label="Músicas amadas"
            value={lovedSongsCount > 0 ? `${lovedSongsCount}` : '0'}
            positive={lovedSongsCount > 0}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <a
            href={`/p/${project.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center text-sm border border-white/20 text-white/60 hover:text-white rounded-xl py-2 transition"
          >
            👀 Ver
          </a>
          <button
            onClick={() => setShowShare(true)}
            className="flex-1 text-sm bg-pink-500/80 hover:bg-pink-500 text-white rounded-xl py-2 transition"
          >
            📎 Compartilhar
          </button>
        </div>
      </div>

      {showShare && (
        <ShareSheet url={url} recipientName={project.recipientName} onClose={() => setShowShare(false)} />
      )}
    </>
  )
}

function StatMini({
  emoji, label, value, positive
}: { emoji: string; label: string; value: string; positive?: boolean }) {
  return (
    <div className="bg-white/5 rounded-xl px-3 py-2">
      <p className="text-white/40 text-xs">{emoji} {label}</p>
      <p className={`text-sm font-semibold mt-0.5 ${
        positive ? 'text-pink-300' : 'text-white/70'
      }`}>{value}</p>
    </div>
  )
}
