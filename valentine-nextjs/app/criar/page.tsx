'use client'

import { useWizard } from '@/hooks/useWizard'
import Step1Casal from '@/components/wizard/Step1Casal'
import Step2Universo from '@/components/wizard/Step2Universo'
import Step3Memorias from '@/components/wizard/Step3Memorias'
import Step4Carta from '@/components/wizard/Step4Carta'
import Step5Revisao from '@/components/wizard/Step5Revisao'
import Step6Checkout from '@/components/wizard/Step6Checkout'

export default function CriarPage() {
  const wizard = useWizard()

  async function handleStep1Next() {
    // Cria rascunho no backend ao sair do step 1
    if (!wizard.presenteId) {
      const id = await wizard.createDraft()
      if (!id) return
    }
    wizard.next()
  }

  async function handleStep2Next() {
    if (wizard.presenteId) {
      await wizard.saveStep({
        config_universo: wizard.data.config_universo,
        metadados_casal: wizard.data.metadados_casal,
      })
    }
    wizard.next()
  }

  async function handleStep3Next() {
    if (wizard.presenteId) {
      await wizard.saveStep({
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
      // Salva modulos_ativos via rota específica (valida plano no backend)
      await fetch('/api/wizard/etapa-1-5/modulos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presente_id: wizard.presenteId,
          modulos: wizard.data.modulos_ativos,
        }),
      })

      // Salva carta final
      if (wizard.data.modulos_ativos.carta_final.ativa && wizard.data.modulos_ativos.carta_final.texto) {
        await fetch('/api/wizard/etapa-1-5/carta-final', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presente_id: wizard.presenteId,
            texto: wizard.data.modulos_ativos.carta_final.texto,
            assinatura: wizard.data.modulos_ativos.carta_final.assinatura,
          }),
        })
      }

      // Salva linha do tempo
      if (wizard.data.modulos_ativos.linha_do_tempo && wizard.data.linha_tempo.length > 0) {
        await fetch('/api/wizard/etapa-1-5/linha-do-tempo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presente_id: wizard.presenteId,
            marcos: wizard.data.linha_tempo.filter((m) => m.data_marco && m.titulo_evento),
          }),
        })
      }

      // Salva conquistas
      if (wizard.data.modulos_ativos.conquistas && wizard.data.conquistas_personalizadas.length > 0) {
        await fetch('/api/wizard/etapa-1-5/conquistas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presente_id: wizard.presenteId,
            conquistas: wizard.data.conquistas_personalizadas.filter((c) => c.titulo_conquista),
          }),
        })
      }

      // Salva proposta
      if (wizard.data.modulos_ativos.proposta && wizard.data.proposta.pergunta) {
        await fetch('/api/wizard/etapa-1-5/proposta', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presente_id: wizard.presenteId,
            ...wizard.data.proposta,
          }),
        })
      }

      // Salva playlist
      if (wizard.data.modulos_ativos.playlist && wizard.data.playlist) {
        await fetch('/api/wizard/etapa-1-5/playlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            presente_id: wizard.presenteId,
            config: wizard.data.playlist,
          }),
        })
      }
    }
    wizard.next()
  }

  return (
    <div className="min-h-screen bg-[#0d0d0f]">
      {wizard.step === 1 && (
        <Step1Casal
          data={wizard.data}
          update={wizard.update}
          onNext={handleStep1Next}
          saving={wizard.saving}
        />
      )}
      {wizard.step === 2 && (
        <Step2Universo
          data={wizard.data}
          update={wizard.update}
          onNext={handleStep2Next}
          onBack={wizard.back}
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
          goTo={wizard.goTo}
          saving={wizard.saving}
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
