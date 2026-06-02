'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useConversationFlow, type ConversationStep } from '@/hooks/useConversationFlow'
import type { WizardData, ChatEstado } from '@/lib/presente/wizardtypes'

type ChatStepKey = 'momento' | 'historia' | 'universo'

// Embrulha o motor de conversação (useConversationFlow) com o que todo step de
// chat do wizard precisa: persistência do transcript no rascunho, respeito ao
// reduced-motion (D3) e o `goToStep` para voltar/editar (#1).
//
// O estado salvo é capturado UMA VEZ na montagem (ref) — assim a persistência
// (que escreve em data.chat_estado) não realimenta o motor e cria o loop que o
// StepHistoria antigo precisou contornar à mão.
export function useWizardChat(
  stepKey: ChatStepKey,
  steps: ConversationStep[],
  update: (patch: Partial<WizardData>) => void,
  savedChat?: ChatEstado,
) {
  const reducedMotion = !!useReducedMotion()
  const initial = useRef(savedChat)

  const flow = useConversationFlow(steps, initial.current, { reducedMotion })
  const { messages, currentStepIndex, isComplete } = flow

  useEffect(() => {
    const patch: NonNullable<WizardData['chat_estado']> = {}
    patch[stepKey] = { messages, currentStepIndex, isComplete }
    update({ chat_estado: patch })
    // update e stepKey são estáveis; persiste apenas quando o transcript muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, currentStepIndex, isComplete])

  return {
    ...flow,
    reducedMotion,
    currentStep: steps[currentStepIndex] as ConversationStep | undefined,
    hadSavedChat: !!initial.current,
  }
}
