'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { usePresentes } from '@/hooks/usePresentes'
import { useAuth } from '@/hooks/useAuth'
import PresenteCard from '@/components/dashboard/PresenteCard'
import EmptyDashboard from '@/components/dashboard/EmptyDashboard'
import StatCard from '@/components/dashboard/StatCard'
import AccountSettings from '@/components/dashboard/AccountSettings'
import DashboardHeader from '@/components/dashboard/DashboardHeader'

const POLL_INTERVAL_MS = 60_000

export default function DashboardPage() {
  const router = useRouter()
  const { authenticated, loading: authLoading } = useAuth()
  const { presentes, loading, refreshing, error, refresh } = usePresentes()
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
  if (authLoading || (loading && presentes.length === 0)) {
    return (
      <div className="wizard-theme min-h-screen -mt-16" style={{ backgroundColor: 'var(--wiz-bg)' }}>
        {/* placeholder do header fixo */}
        <div className="h-16" style={{ backgroundColor: 'var(--wiz-card)', borderBottom: '1px solid var(--wiz-border)' }} />
        <main className="pb-32 px-4 pt-4 max-w-2xl mx-auto" aria-busy>
          <div className="h-9 w-48 rounded animate-pulse mb-8" style={{ backgroundColor: 'var(--wiz-border)' }} />
          <div className="grid grid-cols-3 gap-3 mb-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--wiz-input-bg)' }} />
            ))}
          </div>
          <div className="flex flex-col gap-5">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-40 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--wiz-input-bg)' }} />
            ))}
          </div>
        </main>
      </div>
    )
  }

  const totalAccepted = presentes.filter((p) => p.accepted).length
  const totalAtivos   = presentes.filter((p) => p.statusAtivo).length
  const expirando     = presentes.filter((p) => {
    if (!p.expiraEm || !p.statusAtivo) return false
    const dias = Math.ceil((new Date(p.expiraEm).getTime() - Date.now()) / 86_400_000)
    return dias > 0 && dias <= 30
  }).length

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
              {presentes.length} {presentes.length === 1 ? 'experiência' : 'experiências'}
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

        {presentes.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            <StatCard
              emoji="❤️"
              label="Aceitaram"
              value={totalAccepted}
              sub={totalAccepted < presentes.length ? `de ${presentes.length}` : undefined}
              highlight={totalAccepted > 0}
            />
            <StatCard
              emoji="✨"
              label="Experiências"
              value={presentes.length}
              sub={presentes.length - totalAtivos > 0 ? `${presentes.length - totalAtivos} rascunho${presentes.length - totalAtivos > 1 ? 's' : ''}` : undefined}
            />
            {expirando > 0 ? (
              <StatCard
                emoji="⚠️"
                label="Expirando"
                value={expirando}
                sub="em 30 dias"
              />
            ) : (
              <StatCard
                emoji="⚡"
                label="Ativos"
                value={totalAtivos}
              />
            )}
          </div>
        )}

        {presentes.length === 0 ? (
          <EmptyDashboard />
        ) : (
          <div className="flex flex-col gap-5">
            {presentes.map((presente) => (
              <PresenteCard
                key={presente.hash}
                data={{
                  id: presente.id,
                  hash: presente.hash,
                  nomeCriador: presente.nomeCriador,
                  nomeDestinatario: presente.nomeDestinatario,
                  universoPrincipal: presente.universoPrincipal,
                  createdAt: presente.createdAt,
                  media: presente.media,
                  accepted: presente.accepted,
                  statusAtivo: presente.statusAtivo,
                  planoTipo: presente.planoTipo,
                  expiraEm: presente.expiraEm,
                  codigoProtecao: presente.codigoProtecao,
                  fotoCapa: presente.fotoCapa,
                  totalFotos: presente.totalFotos,
                  totalMusicas: presente.totalMusicas,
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
