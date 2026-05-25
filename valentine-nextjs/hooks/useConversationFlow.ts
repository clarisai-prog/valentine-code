'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export interface ConversationStep {
  id: string
  oriMessage: string
  validate?: (value: string) => boolean
  errorMessage?: string
}

interface ChatMessage {
  sender: 'ori' | 'user'
  text: string
  stepId?: string
}

interface UseConversationFlowReturn {
  messages: ChatMessage[]
  currentStepIndex: number
  isTyping: boolean
  isComplete: boolean
  error: string | null
  submitAnswer: (value: string) => boolean
  goToNext: () => void
  reset: () => void
}

const TYPING_DELAY = 600 // ms que a Ori "fica digitando" antes de mostrar a mensagem

interface InitialState {
  messages?: ChatMessage[]
  currentStepIndex?: number
}

export function useConversationFlow(
  steps: ConversationStep[],
  initialState?: InitialState
): UseConversationFlowReturn {
  const [messages, setMessages] = useState<ChatMessage[]>(initialState?.messages ?? [])
  const [currentStepIndex, setCurrentStepIndex] = useState(initialState?.currentStepIndex ?? 0)
  const [isTyping, setIsTyping] = useState((initialState?.messages?.length ?? 0) === 0)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isComplete = currentStepIndex >= steps.length

  // Mostra a mensagem da Ori do step atual após typing delay
  useEffect(() => {
    if (isComplete) {
      setIsTyping(false)
      return
    }

    const step = steps[currentStepIndex]
    if (!step) {
      setIsTyping(false)
      return
    }

    // Verifica se a mensagem deste step já está no histórico
    const alreadyShown = messages.some(
      (m) => m.sender === 'ori' && m.stepId === step.id
    )

    if (alreadyShown) {
      setIsTyping(false)
      return
    }

    setIsTyping(true)
    setError(null)

    timerRef.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: 'ori', text: step.oriMessage, stepId: step.id },
      ])
      setIsTyping(false)
    }, TYPING_DELAY)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStepIndex, isComplete])

  const submitAnswer = useCallback(
    (value: string): boolean => {
      if (isComplete || currentStepIndex >= steps.length) return false

      const step = steps[currentStepIndex]
      if (!step) return false

      // Validação
      if (step.validate && !step.validate(value)) {
        setError(step.errorMessage ?? 'Ops, isso não parece certo. Pode tentar de novo? 💜')
        return false
      }

      setError(null)

      // Adiciona mensagem do usuário
      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: value, stepId: step.id },
      ])

      // Avança para próxima pergunta
      setCurrentStepIndex((idx) => idx + 1)
      setIsTyping(true)

      return true
    },
    [currentStepIndex, isComplete, steps]
  )

  const goToNext = useCallback(() => {
    if (isComplete) return
    setCurrentStepIndex((idx) => idx + 1)
    setIsTyping(true)
    setError(null)
  }, [isComplete])

  const reset = useCallback(() => {
    setMessages([])
    setCurrentStepIndex(0)
    setIsTyping(true)
    setError(null)
  }, [])

  return {
    messages,
    currentStepIndex,
    isTyping,
    isComplete,
    error,
    submitAnswer,
    goToNext,
    reset,
  }
}
