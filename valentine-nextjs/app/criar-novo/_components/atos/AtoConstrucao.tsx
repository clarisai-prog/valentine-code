'use client'

// Ato 4 — A Obra (narrativa P8–P9): fotos + música + cartas (rascunho IA) + Jornada (add-on).
// Reusa os sub-componentes do /criar (conteúdo puro, sem casca) sob a WizardShellNovo, em subtabs.
// SEM PreviewVivo: a narrativa esconde o preview — a revelação é só na entrega.
// Persist: construcao → o page.tsx redireciona pro /checkout-novo ao finalizar.

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShellNovo from '@/app/criar-novo/_components/WizardShellNovo'
import StepConstrucaoFotos from '@/app/criar/_components/steps/StepConstrucaoFotos'
import StepConstrucaoPlaylist from '@/app/criar/_components/steps/StepConstrucaoPlaylist'
import StepConstrucaoCartas from '@/app/criar/_components/steps/StepConstrucaoCartas'
import UpsellCard from '@/app/criar/_components/upsells/UpsellCard'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const SUBTABS = [
  { id: 0, label: 'Fotos' },
  { id: 1, label: 'Música' },
  { id: 2, label: 'Cartas' },
  { id: 3, label: 'Jornada' },
]
const ULTIMA = SUBTABS.length - 1

export default function AtoConstrucao({ data, update, presenteId, onNext, onBack, onSaveDraft, saving }: Props) {
  const [subStep, setSubStep] = useState(0)

  function handleSubNext() {
    if (subStep < ULTIMA) setSubStep((s) => s + 1)
    else onNext()
  }
  function handleSubBack() {
    if (subStep > 0) setSubStep((s) => s - 1)
    else onBack()
  }

  const label = subStep === ULTIMA ? 'Finalizar e ir ao pagamento →' : 'Próxima →'

  return (
    <WizardShellNovo atoIndex={4} onBack={handleSubBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="py-2 flex-1 flex flex-col gap-6">
        {/* Subtabs (sem emoji — quiet luxury) */}
        <div className="flex gap-2">
          {SUBTABS.map(({ id, label }) => {
            const on = subStep === id
            return (
              <button
                key={id}
                onClick={() => setSubStep(id)}
                className="flex-1 py-2 rounded-xl text-xs font-medium border transition-all"
                style={{
                  background: on ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                  borderColor: on ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                  color: on ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* Sub-etapa atual */}
        <AnimatePresence mode="wait">
          <motion.div
            key={subStep}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            {subStep === 0 && <StepConstrucaoFotos data={data} presenteId={presenteId} />}
            {subStep === 1 && <StepConstrucaoPlaylist data={data} update={update} />}
            {subStep === 2 && <StepConstrucaoCartas data={data} update={update} presenteId={presenteId} />}
            {subStep === 3 && (
              <UpsellCard
                tipo="jornada"
                data={data}
                ativo={data.addon_jornada}
                onToggle={() => update({ addon_jornada: !data.addon_jornada })}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <button
          onClick={handleSubNext}
          disabled={saving}
          className="w-full rounded-xl py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50"
          style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
        >
          {saving ? 'Salvando…' : label}
        </button>
      </div>
    </WizardShellNovo>
  )
}
