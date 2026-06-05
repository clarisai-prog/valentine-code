'use client'

import { useReducedMotion } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import ChatComposer from '@/app/criar/_components/chat/ChatComposer'
import { SectionLabel } from '@/app/criar/_components/fields/Chip'
import CityField from '@/app/criar/_components/fields/CityField'
import UpsellCard from '@/app/criar/_components/upsells/UpsellCard'
import MomentoFinalFields from '@/app/criar/_components/upsells/MomentoFinalFields'
import { gerarPerguntaDefault } from '@/app/criar/_data/upsells'
import { TOTAL_STEPS, type WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

// Passo dedicado aos upsells (C4) — em sequência após o Universo. Antes ficavam
// embutidos no fim do StepUniverso. Conteúdo idêntico (Céu do Primeiro Encontro +
// Momento Final); ambos opcionais → sempre dá pra avançar.
export default function StepExpansoes({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const reducedMotion = useReducedMotion() ?? false

  function toggleCeuEstelar() {
    update({ addon_ceu_estelar: !data.addon_ceu_estelar })
  }

  function toggleMomentoFinal() {
    if (data.addon_momento_final) {
      update({ addon_momento_final: false })
      return
    }
    update({
      addon_momento_final: true,
      momento_final_pergunta: data.momento_final_pergunta || gerarPerguntaDefault(data.momento_tipo, data.momento_subtipo, data.nome_destinatario),
      momento_final_label_sim: data.momento_final_label_sim || 'Sim',
      momento_final_label_nao: data.momento_final_label_nao || 'Não',
    })
  }

  return (
    <WizardShell step={4} totalSteps={TOTAL_STEPS} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="space-y-5">
        <div>
          <h2 className="font-display font-bold text-lg" style={{ color: 'var(--wiz-text)' }}>
            Quer deixar ainda mais inesquecível?
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
            Toques extras opcionais — você pode pular e seguir para a construção.
          </p>
        </div>

        <section className="space-y-3">
          <SectionLabel>Extras</SectionLabel>

          <UpsellCard
            tipo="ceu_estelar"
            data={data}
            ativo={data.addon_ceu_estelar}
            onToggle={toggleCeuEstelar}
            reducedMotion={reducedMotion}
          >
            {!data.cidade_encontro && (
              <div className="space-y-2">
                <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                  Qual cidade vai ser o ponto de partida desse mapa?
                </p>
                <CityField
                  value={data.cidade_encontro}
                  onChange={(v) => update({ cidade_encontro: v })}
                  ariaLabel="Cidade onde vocês se conheceram"
                  placeholder="Cidade onde vocês se conheceram"
                />
              </div>
            )}
          </UpsellCard>

          <UpsellCard
            tipo="momento_final"
            data={data}
            ativo={data.addon_momento_final}
            onToggle={toggleMomentoFinal}
            reducedMotion={reducedMotion}
          >
            <MomentoFinalFields data={data} update={update} />
          </UpsellCard>
        </section>
      </div>

      <ChatComposer onAdvance={onNext} canAdvance={true} />
    </WizardShell>
  )
}
