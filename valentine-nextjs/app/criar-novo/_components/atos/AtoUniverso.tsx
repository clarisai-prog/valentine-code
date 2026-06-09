'use client'

// Ato 3 — O Universo + a Proposta (narrativa P6–P7).
// Grade do universo principal + Momento Final (toggle). Corta secundários/personalidades/
// hobbies/estilo (metadados — decisão Carol; editáveis no dashboard). Céu Estelar vira
// upsell decoy no checkout, não toggle aqui. Reusa UniverseCard/UpsellCard/MomentoFinalFields.
// Persist: universo (no page; persistUniverso grava config_universo + addons + momento_final).

import { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShellNovo from '@/app/criar-novo/_components/WizardShellNovo'
import ChatTranscript from '@/app/criar/_components/chat/ChatTranscript'
import ChatComposer from '@/app/criar/_components/chat/ChatComposer'
import UniverseCardNovo from '@/app/criar-novo/_components/UniverseCardNovo'
import UpsellCardNovo from '@/app/criar-novo/_components/construcao/UpsellCardNovo'
import MomentoFinalFields from '@/app/criar/_components/upsells/MomentoFinalFields'
import { useWizardChat } from '@/app/criar/_hooks/useWizardChat'
import type { ConversationStep } from '@/hooks/useConversationFlow'
import type { WizardData, UniversoId } from '@/app/criar/_hooks/useWizard'
import { UNIVERSOS } from '@/lib/universos/universos-dados'
import { UNIVERSO_DESCRICAO, UNIVERSO_IDS_WIZARD } from '@/app/criar/_data/universo'
import { iconeDoUniverso } from '@/app/criar-novo/_data/universoIcones'
import { gerarPerguntaDefault } from '@/app/criar/_data/upsells'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function AtoUniverso({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const principal = data.config_universo.universo_principal
  const valid = principal !== ''

  const conversationSteps = useMemo<ConversationStep[]>(() => {
    const steps: ConversationStep[] = [
      { id: 'intro', oriMessage: 'Agora vamos transformar essa história em um universo. Qual mais tem a cara de vocês?' },
    ]
    if (principal) {
      steps.push({ id: 'confirmacao', oriMessage: 'Que escolha linda. Quer terminar a jornada com a pergunta mais importante de todas?' })
    }
    return steps
  }, [principal])

  const chat = useWizardChat('universo', conversationSteps, update, data.chat_estado?.universo)
  const { messages, isTyping, error, currentStepIndex, goToNext, reducedMotion } = chat

  function selectUniverso(id: UniversoId) {
    update({ config_universo: { ...data.config_universo, universo_principal: id } })
    if (currentStepIndex === 0) goToNext() // revela a confirmação + o Momento Final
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

  const contextTail = data.chat_estado?.historia?.messages?.slice(-2)

  return (
    <WizardShellNovo atoIndex={3} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="flex flex-col flex-1 min-h-[60dvh] py-2 space-y-5">
        <ChatTranscript
          messages={messages}
          isTyping={isTyping}
          error={error}
          reducedMotion={reducedMotion}
          contextTail={contextTail}
          scroll={false}
        />

        {/* Grade do universo principal */}
        <section>
          <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
            {UNIVERSO_IDS_WIZARD.map((id) => (
              <UniverseCardNovo
                key={id}
                Icon={iconeDoUniverso(id)}
                nome={UNIVERSOS[id].nome}
                descricao={UNIVERSO_DESCRICAO[id]}
                selected={principal === id}
                onSelect={() => selectUniverso(id)}
              />
            ))}
          </div>
        </section>

        {/* Momento Final — revelado após escolher o universo */}
        <AnimatePresence>
          {principal && (
            <motion.section
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.4 }}
            >
              <UpsellCardNovo
                tipo="momento_final"
                data={data}
                ativo={data.addon_momento_final}
                onToggle={toggleMomentoFinal}
                reducedMotion={reducedMotion}
              >
                <MomentoFinalFields data={data} update={update} />
              </UpsellCardNovo>
            </motion.section>
          )}
        </AnimatePresence>

        <div className="flex-1" />
        <ChatComposer onAdvance={onNext} canAdvance={valid} />
      </div>
    </WizardShellNovo>
  )
}
