'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import dynamic from 'next/dynamic'
import { useWizard } from '@/app/criar/_hooks/useWizard'
import { useWizardPersistence } from '@/app/criar/_hooks/useWizardPersistence'
import { stepByIndex, type PersistKey } from '@/app/criar/_config/steps'

// ── Steps críticos para primeiro paint (0–3) ────────────────────────────────
import StepAbertura from '@/app/criar/_components/steps/StepAbertura'
import StepMomento from '@/app/criar/_components/steps/StepMomento'
import StepHistoria from '@/app/criar/_components/steps/StepHistoria'
import StepUniverso from '@/app/criar/_components/steps/StepUniverso'
import StepExpansoes from '@/app/criar/_components/steps/StepExpansoes'

// ── Step lazy (4) — reduz bundle inicial ────────────────────────────────────
const StepConstrucao = dynamic(() => import('@/app/criar/_components/steps/StepConstrucao'))

function CriarWizard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const resumeId = searchParams.get('id')
  const wizard = useWizard()
  const persistence = useWizardPersistence(wizard, router)
  const [draftDecided, setDraftDecided] = useState(false)
  const [resumeHandled, setResumeHandled] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  // ── Retomar rascunho via `/criar?id=` (botão "Continuar rascunho" do dashboard)
  // Mesmo navegador → usa o localStorage (fidelidade total, inclui chat). Outro
  // device / sem envelope local → carrega do servidor (dados, sem transcript).
  useEffect(() => {
    if (resumeHandled || !resumeId) return
    setResumeHandled(true)
    setDraftDecided(true) // não exibir o modal genérico de rascunho
    if (wizard.peekDraftId() === resumeId) wizard.loadDraft()
    else void wizard.loadFromServer(resumeId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId, resumeHandled])

  // ── Recuperação de rascunho ──────────────────────────────────────────────
  const showDraftModal = !resumeId && wizard.hasDraft && !draftDecided

  function handleRetomar() {
    wizard.loadDraft()
    setDraftDecided(true)
  }

  // #5: "Começar do zero" apaga o rascunho antigo no servidor (não deixa órfão).
  async function handleNovo() {
    await persistence.discardDraft()
    setDraftDecided(true)
  }

  // ── Navegação ÚNICA: persiste a etapa atual (se houver) e avança ─────────
  // Substitui os 6 handlers off-by-one + os fetch crus do page.tsx antigo.
  const PERSIST_MAP: Record<PersistKey, () => Promise<boolean>> = {
    historia: persistence.persistHistoria,
    universo: persistence.persistUniverso,
    expansoes: persistence.persistExpansoes,
    construcao: persistence.persistConstrucao,
  }

  async function advance() {
    const def = stepByIndex(wizard.step)
    if (def.persist) {
      const ok = await PERSIST_MAP[def.persist]()
      if (!ok) return // erro fica visível via wizard.error; não avança
    }
    // Última etapa de dados: depois de persistir, vai pro /checkout (escolha do
    // plano + pagamento) em vez de `next()`.
    if (def.goesToCheckout) {
      await persistence.goToCheckout()
      return
    }
    wizard.next()
  }

  const onSaveDraft = () => { void persistence.saveSnapshot() }

  // ── Render ───────────────────────────────────────────────────────────────
  const current = stepByIndex(wizard.step)
  const stepProps = {
    data: wizard.data,
    update: wizard.update,
    onNext: advance,
    onBack: wizard.back,
    onSaveDraft,
    saving: wizard.saving,
  }

  return (
    <>
      {/* Modal de rascunho */}
      {showDraftModal && (
        <div
          className="wizard-theme fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(245, 237, 224, 0.95)' }}
        >
          <div
            className="rounded-2xl p-8 w-full max-w-sm text-center space-y-5"
            style={{ backgroundColor: 'var(--wiz-card)', boxShadow: '0 8px 40px rgba(201,122,142,0.2)' }}
          >
            <div className="text-4xl">💾</div>
            <div>
              <h2 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--wiz-text)' }}>
                Você tem um rascunho
              </h2>
              <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                Encontramos um universo que você estava criando. Quer continuar de onde parou?
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleRetomar}
                className="w-full py-3 rounded-xl font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: 'var(--wiz-rose)' }}
              >
                Retomar projeto →
              </button>
              <button
                onClick={handleNovo}
                disabled={wizard.saving}
                className="w-full py-3 rounded-xl text-sm transition hover:opacity-70 disabled:opacity-40"
                style={{ color: 'var(--wiz-muted)' }}
              >
                Começar do zero
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Surface de erro — antes wizard.error era setado e NUNCA renderizado */}
      <AnimatePresence>
        {wizard.error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="wizard-theme fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-sm w-[calc(100%-2rem)]"
          >
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm shadow-lg"
              style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}
            >
              <span className="flex-1">{wizard.error}</span>
              <button
                onClick={() => wizard.setError(null)}
                aria-label="Fechar aviso"
                className="text-white/80 hover:text-white transition"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={wizard.step}
          initial={(shouldReduceMotion ? false : { opacity: 0, y: 16 }) as never}
          animate={{ opacity: 1, y: 0 }}
          exit={(shouldReduceMotion ? false : { opacity: 0, y: -8 }) as never}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3, ease: 'easeOut' }}
        >
          {current.key === 'abertura' && <StepAbertura onNext={advance} />}
          {current.key === 'momento' && <StepMomento {...stepProps} />}
          {current.key === 'historia' && <StepHistoria {...stepProps} />}
          {current.key === 'universo' && <StepUniverso {...stepProps} />}
          {current.key === 'expansoes' && <StepExpansoes {...stepProps} />}
          {current.key === 'construcao' && <StepConstrucao {...stepProps} presenteId={wizard.presenteId} />}
        </motion.div>
      </AnimatePresence>
    </>
  )
}

// useSearchParams exige fronteira de Suspense no App Router.
export default function CriarPage() {
  return (
    <Suspense fallback={null}>
      <CriarWizard />
    </Suspense>
  )
}
