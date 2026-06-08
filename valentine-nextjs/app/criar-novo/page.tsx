'use client'

// Pele NOVA do wizard (F5). Composição que REUSA a lógica viva por import
// (useWizard + useWizardPersistence) e só troca a casca/atos/copy. Espelha
// app/criar/page.tsx, com a narrativa colapsada em atos (_config/atos.ts) e
// saída pro /checkout-novo (pele nova do checkout). Não toca o /criar vivo.

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useWizard } from '@/app/criar/_hooks/useWizard'
import { useWizardPersistence } from '@/app/criar/_hooks/useWizardPersistence'
import { atoByIndex, type PersistKey } from '@/app/criar-novo/_config/atos'
import AtoAbertura from '@/app/criar-novo/_components/atos/AtoAbertura'
import AtoMomento from '@/app/criar-novo/_components/atos/AtoMomento'
import AtoStub from '@/app/criar-novo/_components/atos/AtoStub'

function CriarNovoWizard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const resumeId = searchParams.get('id')
  const wizard = useWizard()
  const persistence = useWizardPersistence(wizard, router)
  const [draftDecided, setDraftDecided] = useState(false)
  const [resumeHandled, setResumeHandled] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  // Retomar rascunho via `/criar-novo?id=` (mesmo contrato do /criar).
  useEffect(() => {
    if (resumeHandled || !resumeId) return
    setResumeHandled(true)
    setDraftDecided(true)
    if (wizard.peekDraftId() === resumeId) wizard.loadDraft()
    else void wizard.loadFromServer(resumeId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId, resumeHandled])

  const showDraftModal = !resumeId && wizard.hasDraft && !draftDecided
  function handleRetomar() { wizard.loadDraft(); setDraftDecided(true) }
  async function handleNovo() { await persistence.discardDraft(); setDraftDecided(true) }

  // persistUniverso é superset (grava config + cidade + addons + momento_final),
  // então o ato 'universo' dispensa persistExpansoes separado.
  const PERSIST_MAP: Record<PersistKey, () => Promise<boolean>> = {
    historia: persistence.persistHistoria,
    universo: persistence.persistUniverso,
    construcao: persistence.persistConstrucao,
  }

  async function advance() {
    const def = atoByIndex(wizard.step)
    if (def.persist) {
      const ok = await PERSIST_MAP[def.persist]()
      if (!ok) return // erro fica visível via wizard.error
    }
    if (def.goesToCheckout) {
      const id = wizard.presenteId
      if (id) router.push(`/checkout-novo?presenteId=${id}`)
      else console.warn('[criar-novo] checkout sem presenteId — abortado')
      return
    }
    wizard.next()
  }

  const onSaveDraft = () => { void persistence.saveSnapshot() }
  const navProps = { onNext: advance, onBack: wizard.back, onSaveDraft, saving: wizard.saving }
  const stepProps = { data: wizard.data, update: wizard.update, ...navProps }

  const current = atoByIndex(wizard.step)

  return (
    <>
      {/* Modal de rascunho */}
      {showDraftModal && (
        <div className="wizard-theme fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(245, 237, 224, 0.95)' }}>
          <div className="rounded-2xl p-8 w-full max-w-sm text-center space-y-5"
            style={{ backgroundColor: 'var(--wiz-card)', boxShadow: '0 8px 40px rgba(201,122,142,0.2)' }}>
            <div>
              <h2 className="font-display font-semibold text-lg mb-1" style={{ color: 'var(--wiz-text)' }}>
                Você tem um rascunho
              </h2>
              <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                Quer continuar de onde parou?
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={handleRetomar}
                className="w-full py-3 rounded-xl font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: 'var(--wiz-rose)' }}>
                Retomar →
              </button>
              <button onClick={handleNovo} disabled={wizard.saving}
                className="w-full py-3 rounded-xl text-sm transition hover:opacity-70 disabled:opacity-40"
                style={{ color: 'var(--wiz-muted)' }}>
                Começar do zero
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Surface de erro */}
      <AnimatePresence>
        {wizard.error && (
          <motion.div role="alert"
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="wizard-theme fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-sm w-[calc(100%-2rem)]">
            <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm shadow-lg"
              style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}>
              <span className="flex-1">{wizard.error}</span>
              <button onClick={() => wizard.setError(null)} aria-label="Fechar aviso" className="text-white/80 hover:text-white transition">✕</button>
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
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {current.key === 'abertura' && <AtoAbertura onNext={advance} />}
          {current.key === 'momento' && <AtoMomento {...stepProps} />}
          {current.key === 'historia' && (
            <AtoStub atoIndex={2} titulo="Nascimento & Mapa"
              descricao="Aniversários e signos de vocês, a cidade onde se conheceram e o céu daquela noite." {...navProps} />
          )}
          {current.key === 'universo' && (
            <AtoStub atoIndex={3} titulo="O Universo"
              descricao="A linguagem visual da experiência — e a pergunta mais importante de todas." {...navProps} />
          )}
          {current.key === 'construcao' && (
            <AtoStub atoIndex={4} titulo="A Obra" nextLabel="Finalizar e ir ao pagamento →"
              descricao="Fotos, a música de vocês e a carta — com um rascunho escrito pela Ori." {...navProps} />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  )
}

export default function CriarNovoPage() {
  return (
    <Suspense fallback={null}>
      <CriarNovoWizard />
    </Suspense>
  )
}
