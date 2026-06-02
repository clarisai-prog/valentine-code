'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import PreviewVivo from './PreviewVivo'
import StepConstrucaoFotos from './StepConstrucaoFotos'
import StepConstrucaoPlaylist from './StepConstrucaoPlaylist'
import StepConstrucaoCartas from './StepConstrucaoCartas'
import UpsellCard from '@/app/criar/_components/upsells/UpsellCard'
import { TOTAL_STEPS } from '@/app/criar/_hooks/useWizard'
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

// Fase 4: a Jornada Jogável (add-on) entrou como última sub-etapa da Construção
// — é uma feature de experiência, encaixa no "montar a experiência".
const SUBTABS = [
  { id: 0, label: '📸 Fotos', ori: 'Cada imagem vai contar um pedaço dessa história.' },
  { id: 1, label: '🎵 Playlist', ori: 'Qual é a trilha sonora de vocês?' },
  { id: 2, label: '✉️ Cartas', ori: 'As palavras que ficarão guardadas para sempre.' },
  { id: 3, label: '🎮 Jornada', ori: 'Que tal transformar tudo isso numa jornada jogável?' },
]

const ULTIMA_SUB = SUBTABS.length - 1

export default function StepConstrucao({ data, update, presenteId, onNext, onBack, onSaveDraft, saving }: Props) {
  const [subStep, setSubStep] = useState(0)

  const oriBase = useOriReacoes('cartas', data.momento_tipo)
  const oriMsg = `${oriBase} ${SUBTABS[subStep].ori}`

  function handleSubNext() {
    if (subStep < ULTIMA_SUB) {
      setSubStep((s) => s + 1)
    } else {
      onNext()
    }
  }

  function handleSubBack() {
    if (subStep > 0) {
      setSubStep((s) => s - 1)
    } else {
      onBack()
    }
  }

  return (
    <WizardShell
      step={4}
      totalSteps={TOTAL_STEPS}
      oriMessage={oriMsg}
      onNext={handleSubNext}
      onBack={handleSubBack}
      onSaveDraft={onSaveDraft}
      nextDisabled={false}
      saving={saving}
      nextLabel={subStep === ULTIMA_SUB ? 'Continuar para pagamento →' : 'Próxima →'}
    >
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Conteúdo principal */}
        <div className="flex-1 min-w-0">
          {/* Tabs de sub-etapa */}
          <div className="flex gap-2 mb-5">
            {SUBTABS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setSubStep(id)}
                className="flex-1 py-2 rounded-xl text-xs font-medium border transition-all"
                style={{
                  background: subStep === id ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                  borderColor: subStep === id ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                  color: subStep === id ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Conteúdo da sub-etapa */}
          <AnimatePresence mode="wait">
            <motion.div
              key={subStep}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              {subStep === 0 && (
                <StepConstrucaoFotos data={data} update={update} presenteId={presenteId} />
              )}
              {subStep === 1 && (
                <StepConstrucaoPlaylist data={data} update={update} />
              )}
              {subStep === 2 && (
                <StepConstrucaoCartas data={data} update={update} presenteId={presenteId} />
              )}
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
        </div>

        {/* Preview Vivo — desktop lateral */}
        <div className="hidden lg:block w-[280px] flex-shrink-0">
          <PreviewVivo data={data} presenteId={presenteId} mode="lateral" />
        </div>
      </div>

      {/* Preview Vivo — mobile botão flutuante */}
      <div className="lg:hidden">
        <PreviewVivo data={data} presenteId={presenteId} mode="modal" />
      </div>
    </WizardShell>
  )
}
