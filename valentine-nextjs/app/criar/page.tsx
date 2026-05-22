'use client'

import { useState } from 'react'
import { useWizard } from '@/hooks/useWizard'
import Step1Casal from '@/components/wizard/Step1Casal'
import Step2Universo from '@/components/wizard/Step2Universo'
import Step3Memorias from '@/components/wizard/Step3Memorias'
import Step4Carta from '@/components/wizard/Step4Carta'
import Step5Revisao from '@/components/wizard/Step5Revisao'
import Step6Checkout from '@/components/wizard/Step6Checkout'

export default function CriarPage() {
  const wizard = useWizard()
  const [draftDecided, setDraftDecided] = useState(false)
  const [loadingStep5, setLoadingStep5] = useState(false)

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

  // ── Handlers de cada step ────────────────────────────────────────────────
  async function handleStep1Next() {
    if (!wizard.presenteId) {
      const id = await wizard.createDraft()
      if (!id) return
    }
    wizard.next()
  }

  async function handleStep2Next() {
    if (wizard.presenteId) {
      wizard.autosave({
        config_universo: wizard.data.config_universo,
        metadados_casal: wizard.data.metadados_casal,
      })
    }
    wizard.next()
  }

  async function handleStep3Next() {
    if (wizard.presenteId) {
      wizard.autosave({
        textos_abertos: wizard.data.textos_abertos,
        layout_galeria: wizard.data.layout_galeria,
      })
    }
    wizard.next()
  }

  async function handleStep4Next() {
    if (wizard.presenteId) {
      await wizard.saveStep({
        carta_texto: wizard.data.carta_texto,
        carta_assinatura: wizard.data.carta_assinatura,
      })
    }
    wizard.next()
  }

  async function handleStep5Next() {
    if (wizard.presenteId) {
      setLoadingStep5(true)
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

        if (wizard.data.modulos_ativos.proposta && wizard.data.proposta.pergunta) {
          calls.push(fetch('/api/wizard/etapa-1-5/proposta', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ presente_id: wizard.presenteId, ...wizard.data.proposta }),
          }))
        }

        if (wizard.data.modulos_ativos.playlist && wizard.data.playlist) {
          calls.push(fetch('/api/wizard/etapa-1-5/playlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ presente_id: wizard.presenteId, config: wizard.data.playlist }),
          }))
        }

        // Salva addon_jogo
        if (wizard.data.addon_jogo) {
          calls.push(fetch(`/api/presentes/${wizard.presenteId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ addon_jogo: true }),
          }))
        }

        await Promise.all(calls)
      } finally {
        setLoadingStep5(false)
      }
    }
    wizard.next()
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0d0d0f]">
      {/* Modal de rascunho */}
      {showDraftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
          <div className="glass rounded-2xl p-8 w-full max-w-sm text-center space-y-5">
            <div className="text-4xl">💾</div>
            <div>
              <h2 className="text-white font-bold text-lg">Você tem um rascunho</h2>
              <p className="text-white/40 text-sm mt-1">
                Encontramos um universo que você estava criando. Quer continuar de onde parou?
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleRetomar}
                className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 rounded-xl font-semibold transition"
              >
                Retomar projeto →
              </button>
              <button
                onClick={handleNovo}
                className="w-full bg-white/5 hover:bg-white/10 text-white/60 py-3 rounded-xl text-sm transition"
              >
                Começar do zero
              </button>
            </div>
          </div>
        </div>
      )}

      {wizard.step === 1 && (
        <Step1Casal
          data={wizard.data}
          update={wizard.update}
          onNext={handleStep1Next}
          onSaveDraft={wizard.presenteId ? handleForceSave : undefined}
          saving={wizard.saving}
        />
      )}
      {wizard.step === 2 && (
        <Step2Universo
          data={wizard.data}
          update={wizard.update}
          onNext={handleStep2Next}
          onBack={wizard.back}
          onSaveDraft={handleForceSave}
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
        <Step4Carta
          data={wizard.data}
          update={wizard.update}
          presenteId={wizard.presenteId}
          onNext={handleStep4Next}
          onBack={wizard.back}
          onSaveDraft={handleForceSave}
          saving={wizard.saving}
        />
      )}
      {wizard.step === 5 && (
        <Step5Revisao
          data={wizard.data}
          update={wizard.update}
          presenteId={wizard.presenteId}
          onNext={handleStep5Next}
          onBack={wizard.back}
          onSaveDraft={handleForceSave}
          goTo={wizard.goTo}
          saving={wizard.saving}
          loading={loadingStep5}
        />
      )}
      {wizard.step === 6 && (
        <Step6Checkout
          data={wizard.data}
          update={wizard.update}
          presenteId={wizard.presenteId}
          onBack={wizard.back}
          saving={wizard.saving}
        />
      )}
    </div>
  )
}
