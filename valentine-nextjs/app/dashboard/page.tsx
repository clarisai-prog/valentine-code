'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { usePresentes } from '@/app/dashboard/_hooks/usePresentes'
import { useAuth } from '@/hooks/useAuth'
import { RefreshCw, Heart } from 'lucide-react'
import PresenteAtelierCard from '@/app/dashboard/_components/PresenteAtelierCard'
import JornadaCard from '@/app/dashboard/_components/JornadaCard'
import AccountSettings from '@/app/dashboard/_components/AccountSettings'
import GaleriaView from '@/app/dashboard/_components/GaleriaView'
import DashboardSidebarV2 from '@/app/dashboard/_components/DashboardSidebarV2'

const POLL_INTERVAL_MS = 60_000

export default function DashboardPage() {
  const router = useRouter()
  const { authenticated, loading: authLoading } = useAuth()
  const { presentes, loading, refreshing, error, refresh } = usePresentes()
  const timerRef = useRef<number | null>(null)
  const [activeTab, setActiveTab] = useState<'projetos' | 'conta' | 'galeria'>('projetos')
  const [impersonate, setImpersonate] = useState<{ userId: string; email: string } | null>(null)

  useEffect(() => {
    if (!authLoading && !authenticated) {
      router.replace('/auth?next=/dashboard')
    }
  }, [authLoading, authenticated, router])

  useEffect(() => {
    if (!authenticated) return
    fetch('/api/admin/impersonate/consume')
      .then((r) => r.json())
      .then((data) => {
        if (data.active && data.userId && data.email) {
          setImpersonate({ userId: data.userId, email: data.email })
        }
      })
      .catch(() => {})
  }, [authenticated])

  useEffect(() => {
    if (!authenticated) return
    const tick = () => { if (document.visibilityState === 'visible') refresh() }
    timerRef.current = window.setInterval(tick, POLL_INTERVAL_MS)
    const onVisibility = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [authenticated, refresh])

  if (authLoading || (loading && presentes.length === 0)) {
    return (
      <div className="wizard-theme flex min-h-screen -mt-16" style={{ backgroundColor: 'var(--wiz-bg)' }}>
        <div className="hidden md:block w-64 flex-shrink-0" style={{ backgroundColor: 'var(--wiz-card)', borderRight: '1px solid var(--wiz-border)' }} />
        <main className="flex-1 pt-14 md:pt-0 pb-8 px-4 md:px-8 md:py-8 max-w-3xl">
          <div className="h-8 w-40 rounded animate-pulse mb-8 mt-2" style={{ backgroundColor: 'var(--wiz-border)' }} />
          <div className="flex flex-col gap-5">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-64 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--wiz-input-bg)' }} />
            ))}
          </div>
        </main>
      </div>
    )
  }

  const totalAccepted = presentes.filter(p => p.accepted).length

  return (
    <div className="wizard-theme flex min-h-screen -mt-16" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      {/* Sidebar */}
      <DashboardSidebarV2 activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main content */}
      <main
        className="flex-1 md:ml-64 min-h-screen"
        style={{ backgroundColor: 'var(--wiz-bg)' }}
      >
        {/* Mobile top spacer */}
        <div className="h-14 md:hidden" />

        <div className="px-4 md:px-8 py-6 md:py-8 max-w-3xl mx-auto md:mx-0">

          {impersonate && (
            <div className="mb-6 rounded-xl px-4 py-3 text-sm border flex items-center justify-between"
              style={{ backgroundColor: 'rgba(212,160,74,0.10)', borderColor: 'rgba(212,160,74,0.30)', color: '#B8860B' }}
            >
              <span>
                🔍 Você está visualizando como <strong>{impersonate.email}</strong>
              </span>
              <button
                onClick={() => setImpersonate(null)}
                className="text-xs underline hover:no-underline"
              >
                Sair
              </button>
            </div>
          )}

          {/* ── Tab: Projetos ──────────────────────────────────────────────── */}
          {activeTab === 'projetos' && (
            <>
              {/* Header da aba */}
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h1
                    className="font-display font-bold"
                    style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', color: 'var(--wiz-text)' }}
                  >
                    Minhas Experiências
                  </h1>
                  {presentes.length > 0 && (
                    <p className="text-sm mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
                      {presentes.length} {presentes.length === 1 ? 'experiência criada' : 'experiências criadas'}
                      {totalAccepted > 0 && (
                        <span style={{ color: 'var(--wiz-rose)' }} className="inline-flex items-center gap-1">
                          {' '}· {totalAccepted} {totalAccepted === 1 ? 'aceita' : 'aceitas'}{' '}
                          <Heart size={14} fill="currentColor" className="inline-block" />
                        </span>
                      )}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => refresh()}
                  disabled={refreshing}
                  aria-label="Atualizar lista"
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border transition disabled:opacity-50 hover:opacity-80"
                  style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)', backgroundColor: 'var(--wiz-card)' }}
                >
                  <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                  Atualizar
                </button>
              </header>

              {/* Erro */}
              {error && error !== 'unauthenticated' && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl px-4 py-3 text-sm"
                  style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#B91C1C' }}
                >
                  Não foi possível carregar.{' '}
                  <button onClick={() => refresh()} className="underline">Tentar de novo</button>
                </div>
              )}

              {/* Cards */}
              {presentes.length === 0 ? (
                <JornadaCard />
              ) : (
                <div className="flex flex-col gap-5">
                  {presentes.map(presente => (
                    <PresenteAtelierCard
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
                        dataEntrega: presente.dataEntrega,
                        marcaZeroData: presente.marcaZeroData,
                        cidadeEncontro: presente.cidadeEncontro,
                        comoConheceram: presente.comoConheceram,
                        mapaCeuUrl: presente.mapaCeuUrl,
                        pagamentoId: presente.pagamentoId,
                        addonJornada: presente.addonJornada,
                        addonCeuEstelar: presente.addonCeuEstelar,
                        addonMomentoFinal: presente.addonMomentoFinal,
                      }}
                      onRefresh={() => refresh()}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── Tab: Galeria ───────────────────────────────────────────────── */}
          {activeTab === 'galeria' && <GaleriaView presentes={presentes} />}

          {/* ── Tab: Minha Conta ───────────────────────────────────────────── */}
          {activeTab === 'conta' && (
            <>
              <header className="mb-6">
                <h1
                  className="font-display font-bold"
                  style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', color: 'var(--wiz-text)' }}
                >
                  Minha Conta
                </h1>
                <p className="text-sm mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
                  Perfil, segurança e privacidade
                </p>
              </header>
              <AccountSettings />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
