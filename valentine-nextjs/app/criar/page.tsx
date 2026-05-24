'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useWizard } from '@/hooks/useWizard'

// ── Steps novos (FASE 2) ───────────────────────────────────────────────────
import StepAbertura from '@/components/wizard/steps/StepAbertura'
import StepMomento from '@/components/wizard/steps/StepMomento'
import StepHistoria from '@/components/wizard/steps/StepHistoria'

// ── Steps novos FASE 4–5 ─────────────────────────────────────────────────
import StepUniverso from '@/components/wizard/steps/StepUniverso'
import StepConstrucao from '@/components/wizard/steps/StepConstrucao'
import StepExpansoes from '@/components/wizard/steps/StepExpansoes'
import StepPlano from '@/components/wizard/steps/StepPlano'
import StepCheckout from '@/components/wizard/steps/StepCheckout'

export default function CriarPage() {
  const wizard = useWizard()
  const [draftDecided, setDraftDecided] = useState(false)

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

  // ── Novo fluxo: Step 0 → Step 1 → Step 2 ─────────────────────────────────
  function handleStep0Next() {
    wizard.next() // vai para step 1 (StepMomento)
  }

  function handleStep1Next() {
    wizard.next() // vai para step 2 (StepHistoria)
  }

  // Step 2: cria draft ao avançar (primeiro momento com dados obrigatórios)
  async function handleStep2Next() {
    if (!wizard.presenteId) {
      const id = await wizard.createDraft()
      if (!id) return
      // Salva os dados da etapa 1 + 2 no draft
      await wizard.saveStep(
        {
          nome_criador: wizard.data.nome_criador.trim(),
          nome_destinatario: wizard.data.nome_destinatario.trim(),
          apelido_destinatario: wizard.data.apelido_destinatario.trim() || null,
          nasc_criador: wizard.data.nasc_criador || null,
          nasc_destinatario: wizard.data.nasc_destinatario || null,
          signo_criador: wizard.data.signo_criador || null,
          signo_destinatario: wizard.data.signo_destinatario || null,
          marco_zero_data: wizard.data.marco_zero_data || null,
          data_entrega: wizard.data.data_entrega || null,
          cidade_encontro: wizard.data.cidade_encontro.trim() || null,
          como_conheceram: wizard.data.como_conheceram.trim() || null,
          momento_tipo: wizard.data.momento_tipo || null,
          momento_subtipo: wizard.data.momento_subtipo || null,
          momento_outro_texto: wizard.data.momento_outro_texto.trim() || null,
          schema_version: 2,
        },
        id,
      )
    } else {
      await wizard.saveStep({
        nome_criador: wizard.data.nome_criador.trim(),
        nome_destinatario: wizard.data.nome_destinatario.trim(),
        apelido_destinatario: wizard.data.apelido_destinatario.trim() || null,
        nasc_criador: wizard.data.nasc_criador || null,
        nasc_destinatario: wizard.data.nasc_destinatario || null,
        signo_criador: wizard.data.signo_criador || null,
        signo_destinatario: wizard.data.signo_destinatario || null,
        marco_zero_data: wizard.data.marco_zero_data || null,
        data_entrega: wizard.data.data_entrega || null,
        cidade_encontro: wizard.data.cidade_encontro.trim() || null,
        como_conheceram: wizard.data.como_conheceram.trim() || null,
        momento_tipo: wizard.data.momento_tipo || null,
        momento_subtipo: wizard.data.momento_subtipo || null,
        momento_outro_texto: wizard.data.momento_outro_texto.trim() || null,
      })
    }
    wizard.next() // vai para step 3 (Universo)
  }

  // ── Salvar rascunho manualmente ─────────────────────────────────────────
  async function handleForceSave() {
    if (!wizard.presenteId) return
    await wizard.saveStep({
      nome_criador: wizard.data.nome_criador,
      nome_destinatario: wizard.data.nome_destinatario,
      config_universo: wizard.data.config_universo,
      metadados_casal: wizard.data.metadados_casal,
      carta_abertura_texto: wizard.data.carta_abertura_texto,
      carta_abertura_assinatura: wizard.data.carta_abertura_assinatura,
      carta_final_texto: wizard.data.carta_final_texto,
      carta_final_assinatura: wizard.data.carta_final_assinatura,
      addon_jornada: wizard.data.addon_jornada,
      addon_ceu_estelar: wizard.data.addon_ceu_estelar,
      addon_momento_final: wizard.data.addon_momento_final,
      momento_final_pergunta: wizard.data.momento_final_pergunta,
      momento_final_label_sim: wizard.data.momento_final_label_sim,
      momento_final_label_nao: wizard.data.momento_final_label_nao,
    })
  }

  // Step 3: Universo → avança para Construção
  async function handleStep4Next() {
    if (wizard.presenteId) {
      wizard.autosave({
        config_universo: wizard.data.config_universo,
        metadados_casal: wizard.data.metadados_casal,
      })
    }
    wizard.next()
  }

  // Step 4: Construção (FASE 4 — Fotos · Playlist · Cartas)
  async function handleStep4ConstrucaoNext() {
    if (wizard.presenteId) {
      const calls: Promise<Response>[] = []
      // Salvar cartas
      calls.push(
        fetch(`/api/presentes/${wizard.presenteId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            carta_abertura_texto: wizard.data.carta_abertura_texto,
            carta_abertura_assinatura: wizard.data.carta_abertura_assinatura,
            carta_final_texto: wizard.data.carta_final_texto,
            carta_final_assinatura: wizard.data.carta_final_assinatura,
          }),
        })
      )
      // Salvar playlist
      if (wizard.data.playlist) {
        calls.push(
          fetch('/api/wizard/etapa-1-5/playlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ presente_id: wizard.presenteId, config: wizard.data.playlist }),
          })
        )
      }
      await Promise.all(calls)
    }
    wizard.next() // vai para step 5 (Expansões)
  }

  // ── Render ─────────────────────────────────────────────────────────────────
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
          {/* Step 0 — Abertura (sem WizardShell, fundo escuro) */}
          {wizard.step === 0 && (
            <StepAbertura onNext={handleStep0Next} />
          )}

          {/* Step 1 — O Momento */}
          {wizard.step === 1 && (
            <StepMomento
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep1Next}
              onBack={wizard.back}
              saving={wizard.saving}
            />
          )}

          {/* Step 2 — A História */}
          {wizard.step === 2 && (
            <StepHistoria
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep2Next}
              onBack={wizard.back}
              saving={wizard.saving}
            />
          )}

          {/* Step 3 — Universo (antigo, renomeado na FASE 3) */}
          {wizard.step === 3 && (
            <StepUniverso
              data={wizard.data}
              update={wizard.update}
              onNext={handleStep4Next}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}

          {/* Step 4 — Construção (FASE 4: Fotos · Playlist · Cartas) */}
          {wizard.step === 4 && (
            <StepConstrucao
              data={wizard.data}
              update={wizard.update}
              presenteId={wizard.presenteId}
              onNext={handleStep4ConstrucaoNext}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}

          {/* Step 5 — Expansões Emocionais (FASE 5) */}
          {wizard.step === 5 && (
            <StepExpansoes
              data={wizard.data}
              update={wizard.update}
              onNext={() => wizard.goTo(6)}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}

          {/* Step 6 — Escolha do Plano (FASE 5) */}
          {wizard.step === 6 && (
            <StepPlano
              data={wizard.data}
              update={wizard.update}
              onNext={() => wizard.goTo(7)}
              onBack={wizard.back}
              onSaveDraft={handleForceSave}
              saving={wizard.saving}
            />
          )}

          {/* Step 7 — Checkout Emocional (FASE 5) */}
          {wizard.step === 7 && (
            <StepCheckout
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
