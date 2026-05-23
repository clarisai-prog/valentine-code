'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useWizard } from '@/hooks/useWizard'
import Step1Criador from '@/components/wizard/Step1Criador'
import Step2Destinatario from '@/components/wizard/Step2Destinatario'
import Step3Memorias from '@/components/wizard/Step3Memorias'
import Step2Universo from '@/components/wizard/Step2Universo'
import Step4Carta from '@/components/wizard/Step4Carta'
import Step6Playlist from '@/components/wizard/Step6Playlist'
import Step7Conquistas from '@/components/wizard/Step7Conquistas'
import Step8Revisao from '@/components/wizard/Step8Revisao'
import Step6Checkout from '@/components/wizard/Step6Checkout'

export default function CriarPage() {
  const wizard = useWizard()
  const [draftDecided, setDraftDecided] = useState(false)
  const [loadingStep8, setLoadingStep8] = useState(false)

  // ── Recuperação de rascunho ──────────────────────────────────────────────
  const showDraftModal = wizard.hasDraft && !draftDecided

  function handleRetomar() {
    wizard.loadDraft()
    setDraftDecided(true)
  }

  function handleNovo() {
    wizard.clearDraft()
    setDraftDecided(true)
  }

  // ── Salvar rascunho manualmente ─────────────────────────────────────────
  async function handleForceSave() {
    if (!wizard.presenteId) return
    await wizard.saveStep({
      nome_criador: wizard.data.nome_criador,
      nome_destinatario: wizard.data.nome_destinatario,
      config_universo: wizard.data.config_universo,
      metadados_casal: wizard.data.metadados_casal,
      textos_abertos: wizard.data.textos_abertos,
      layout_galeria: wizard.data.layout_galeria,
      carta_texto: wizard.data.carta_texto,
      carta_assinatura: wizard.data.carta_assinatura,
      modulos_ativos: wizard.data.modulos_ativos,
      addon_jogo: wizard.data.addon_jogo,
    })
  }

  // ── Step 1: Criador — só avança localmente, sem criar draft ainda ────────
  function handleStep1Next() {
    wizard.next()
  }

  // ── Step 2: Destinatário — cria o draft aqui (nome_destinatario disponível)
  async function handleStep2Next() {
    if (!wizard.presenteId) {
      const id = await wizard.createDraft()
      if (!id) return
      wizard.autosave({
        metadados_casal: wizard.data.metadados_casal,
        nasc_criador: wizard.data.nasc_criador || null,
        nasc_destinatario: wizard.data.nasc_destinatario || null,
        signo_criador: wizard.data.signo_criador || null,
        signo_destinatario: wizard.data.signo_destinatario || null,
        marco_zero_data: wizard.data.marco_zero_data || null,
        email_destinatario: wizard.data.email_destinatario || null,
        tipo_presente: wizard.data.tipo_presente || null,
      } as Parameters<typeof wizard.autosave>[0], id)
    } else {
      wizard.autosave({
        nome_destinatario: wizard.data.nome_destinatario,
        metadados_casal: wizard.data.metadados_casal,
        marco_zero_data: wizard.data.marco_zero_data || null,
        nasc_criador: wizard.data.nasc_criador || null,
        nasc_destinatario: wizard.data.nasc_destinatario || null,
        signo_criador: wizard.data.signo_criador || null,
        signo_destinatario: wizard.data.signo_destinatario || null,
        email_destinatario: wizard.data.email_destinatario || null,
      } as Parameters<typeof wizard.autosave>[0])
    }
    wizard.next()
  }

  // ── Step 3: Memórias ────────────────────────────────────────────────────
  async function handleStep3Next() {
    if (wizard.presenteId) {
      wizard.autosave({
        textos_abertos: wizard.data.textos_abertos,
        layout_galeria: wizard.data.layout_galeria,
      })
    }
    wizard.next()
  }

  // ── Step 4: Universo ────────────────────────────────────────────────────
  async function handleStep4Next() {
    if (wizard.presenteId) {
      wizard.autosave({
        config_universo: wizard.data.config_universo,
        metadados_casal: wizard.data.metadados_casal,
      })
    }
    wizard.next()
  }

  // ── Step 5: Carta ────────────────────────────────────────────────────────
  async function handleStep5Next() {
    if (wizard.presenteId) {
      await wizard.saveStep({
        carta_texto: wizard.data.carta_texto,
        carta_assinatura: wizard.data.carta_assinatura,
      })
    }
    wizard.next()
  }

  // ── Step 6: Playlist ─────────────────────────────────────────────────────
  async function handleStep6Next() {
    if (wizard.presenteId && wizard.data.modulos_ativos.playlist && wizard.data.playlist) {
      await fetch('/api/wizard/etapa-1-5/playlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: wizard.presenteId, config: wizard.data.playlist }),
      })
    }
    wizard.next()
  }

  // ── Step 7: Conquistas / Linha do tempo ──────────────────────────────────
  async function handleStep7Next() {
    if (wizard.presenteId) {
      const calls: Promise<Response>[] = []

      if (wizard.data.modulos_ativos.linha_do_tempo && wizard.data.linha_tempo.length > 0) {
        calls.push(fetch('/api/wizard/etapa-1-5/linha-do-tempo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presente_id: wizard.presenteId,
            marcos: wizard.data.linha_tempo.filter((m) => m.data_marco && m.titulo_evento),
          }),
        }))
      }

      if (wizard.data.modulos_ativos.conquistas && wizard.data.conquistas_personalizadas.length > 0) {
        calls.push(fetch('/api/wizard/etapa-1-5/conquistas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presente_id: wizard.presenteId,
            conquistas: wizard.data.conquistas_personalizadas.filter((c) => c.titulo_conquista),
          }),
        }))
      }

      if (calls.length > 0) await Promise.all(calls)
    }
    wizard.next()
  }

  // ── Step 8: Revisão — salva tudo e vai para o checkout ───────────────────
  async function handleStep8Next() {
    if (wizard.presenteId) {
      setLoadingStep8(true)
      try {
        const calls: Promise<Response>[] = [
          fetch('/api/wizard/etapa-1-5/modulos', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ presente_id: wizard.presenteId, modulos: wizard.data.modulos_ativos }),
          }),
        ]

        if (wizard.data.modulos_ativos.carta_final.ativa && wizard.data.modulos_ativos.carta_final.texto) {
          calls.push(fetch('/api/wizard/etapa-1-5/carta-final', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              presente_id: wizard.presenteId,
              texto: wizard.data.modulos_ativos.carta_final.texto,
              assinatura: wizard.data.modulos_ativos.carta_final.assinatura,
            }),
          }))
        }

        if (wizard.data.modulos_ativos.proposta && wizard.data.proposta.pergunta) {
          calls.push(fetch('/api/wizard/etapa-1-5/proposta', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ presente_id: wizard.presenteId, ...wizard.data.proposta }),
          }))
        }

        if (wizard.data.addon_jogo) {
          calls.push(fetch(`/api/presentes/${wizard.presenteId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ addon_jogo: true }),
          }))
        }

        await Promise.all(calls)
      } finally {
        setLoadingStep8(false)
      }
    }
    // Checkout é step 9 — usa goTo para escapar do cap em TOTAL_STEPS
    wizard.goTo(9)
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      {/* Modal de rascunho */}
      {showDraftModal && (
        <div className="wizard-theme fixed inset-0 z-50 flex items-center justify-center px-4" style={{ backgroundColor: 'rgba(245, 237, 224, 0.95)' }}>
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
                className="w-full py-3 rounded-xl text-sm transition hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                Começar do zero
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={wizard.step}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {wizard.step === 1 && (
            <Step1Criador
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep1Next}
              saving={wizard.saving}
            />
          )}
          {wizard.step === 2 && (
            <Step2Destinatario
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep2Next}
              onBack={wizard.back}
              onSaveDraft={wizard.presenteId ? handleForceSave : undefined}
              saving={wizard.saving}
            />
          )}
          {wizard.step === 3 && (
            <Step3Memorias
              data={wizard.data}
              update={wizard.update}
              presenteId={wizard.presenteId}
              onNext={handleStep3Next}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}
          {wizard.step === 4 && (
            <Step2Universo
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep4Next}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}
          {wizard.step === 5 && (
            <Step4Carta
              data={wizard.data}
              update={wizard.update}
              presenteId={wizard.presenteId}
              onNext={handleStep5Next}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}
          {wizard.step === 6 && (
            <Step6Playlist
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep6Next}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}
          {wizard.step === 7 && (
            <Step7Conquistas
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep7Next}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}
          {wizard.step === 8 && (
            <Step8Revisao
              data={wizard.data}
              update={wizard.update}
              presenteId={wizard.presenteId}
              onNext={handleStep8Next}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              goTo={wizard.goTo}
              saving={wizard.saving}
              loading={loadingStep8}
            />
          )}
          {wizard.step === 9 && (
            <Step6Checkout
              data={wizard.data}
              update={wizard.update}
              presenteId={wizard.presenteId}
              onBack={wizard.back}
              saving={wizard.saving}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  )
}
