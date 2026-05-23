'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useProjects } from '@/hooks/useProjects'
import { useAuth } from '@/hooks/useAuth'
import ProjectCard from '@/components/dashboard/ProjectCard'
import EmptyDashboard from '@/components/dashboard/EmptyDashboard'
import StatCard from '@/components/dashboard/StatCard'
import AccountSettings from '@/components/dashboard/AccountSettings'
import DashboardHeader from '@/components/dashboard/DashboardHeader'

const POLL_INTERVAL_MS = 60_000

export default function DashboardPage() {
  const router = useRouter()
  const { authenticated, loading: authLoading } = useAuth()
  const { projects, loading, refreshing, error, refresh } = useProjects()
  const timerRef = useRef<number | null>(null)

  // Redirect anônimo para /auth com next preservado.
  useEffect(() => {
    if (!authLoading && !authenticated) {
      router.replace('/auth?next=/dashboard')
    }
  }, [authLoading, authenticated, router])

  // Polling preserva contexto, mas pausa em aba oculta — economiza requests e bateria.
  useEffect(() => {
    if (!authenticated) return

    const tick = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    timerRef.current = window.setInterval(tick, POLL_INTERVAL_MS)

    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [authenticated, refresh])

  // Loading inicial — skeleton evita CLS.
  if (authLoading || (loading && projects.length === 0)) {
    return (
      <div className="wizard-theme min-h-screen -mt-16" style={{ backgroundColor: 'var(--wiz-bg)' }}>
        {/* placeholder do header fixo */}
        <div className="h-16" style={{ backgroundColor: 'var(--wiz-card)', borderBottom: '1px solid var(--wiz-border)' }} />
        <main className="pb-32 px-4 pt-4 max-w-2xl mx-auto" aria-busy>
          <div className="h-9 w-48 rounded animate-pulse mb-8" style={{ backgroundColor: 'var(--wiz-border)' }} />
          <div className="grid grid-cols-2 gap-3 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--wiz-input-bg)' }} />
            ))}
          </div>
          <div className="flex flex-col gap-5">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-48 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--wiz-input-bg)' }} />
            ))}
          </div>
        </main>
      </div>
    )
  }

  const totalAccepted = projects.filter((p) => p.accepted).length
  const totalOpened = projects.filter((p) => p.accepted || p.lovedSongsCount > 0 || p.quizResponsesCount > 0).length
  const totalSongs = projects.reduce((acc, p) => acc + p.lovedSongsCount, 0)

  return (
    <div className="wizard-theme min-h-screen -mt-16" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      <DashboardHeader />
      <main className="pb-32 px-4 pt-4 max-w-2xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1
              className="font-display font-bold text-3xl"
              style={{ color: 'var(--wiz-text)' }}
            >
              Dashboard
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--wiz-muted)' }}>
              {projects.length} {projects.length === 1 ? 'experiência' : 'experiências'}
            </p>
          </div>
          <button
            onClick={() => refresh()}
            disabled={refreshing}
            aria-label="Atualizar"
            className="text-sm px-3 py-2 rounded-xl border transition disabled:opacity-50 hover:opacity-80"
            style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)', backgroundColor: 'var(--wiz-card)' }}
          >
            {refreshing ? '...' : 'Atualizar'}
          </button>
        </header>

        {error && error !== 'unauthenticated' && (
          <div
            role="alert"
            className="mb-6 rounded-xl px-4 py-3 text-sm"
            style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#B91C1C' }}
          >
            Não foi possível carregar agora. {error}{' '}
            <button onClick={() => refresh()} className="underline ml-1">
              Tentar de novo
            </button>
          </div>
        )}

        {projects.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mb-8">
            <StatCard emoji="👀" label="Visualizaram" value={totalOpened} sub={`de ${projects.length}`} />
            <StatCard emoji="❤️" label="Aceitaram" value={totalAccepted} highlight={totalAccepted > 0} />
            <StatCard emoji="🎵" label="Músicas amadas" value={totalSongs} />
            <StatCard emoji="✨" label="Projetos" value={projects.length} />
          </div>
        )}

        {projects.length === 0 ? (
          <EmptyDashboard />
        ) : (
          <div className="flex flex-col gap-5">
            {projects.map((project) => (
              <ProjectCard
                key={project.slug}
                data={{
                  slug: project.slug,
                  senderName: project.senderName,
                  recipientName: project.recipientName,
                  theme: project.theme,
                  createdAt: project.createdAt,
                  media: project.media,
                  accepted: project.accepted,
                  lovedSongsCount: project.lovedSongsCount,
                  quizResponsesCount: project.quizResponsesCount,
                }}
                onRefresh={() => refresh()}
              />
            ))}
          </div>
        )}

        <AccountSettings />
      </main>
    </div>
  )
}
