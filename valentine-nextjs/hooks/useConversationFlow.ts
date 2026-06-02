'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export interface ConversationStep {
  id: string
  oriMessage: string
  validate?: (value: string) => boolean
  errorMessage?: string
}

export interface ChatMessage {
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
  goToStep: (index: number) => void
  reset: () => void
}

const TYPING_DELAY = 600 // ms que a Ori "fica digitando" antes de mostrar a mensagem

interface InitialState {
  messages?: ChatMessage[]
  currentStepIndex?: number
}

interface Options {
  // D3 — quando o usuário pede menos movimento, a Ori "responde" sem o atraso
  // de digitação (a TypewriterText já pula a animação por conta própria).
  reducedMotion?: boolean
}

export function useConversationFlow(
  steps: ConversationStep[],
  initialState?: InitialState,
  options?: Options,
): UseConversationFlowReturn {
  const typingDelay = options?.reducedMotion ? 0 : TYPING_DELAY
  const [messages, setMessages] = useState<ChatMessage[]>(initialState?.messages ?? [])
  const [currentStepIndex, setCurrentStepIndex] = useState(initialState?.currentStepIndex ?? 0)
  const [isTyping, setIsTyping] = useState((initialState?.messages?.length ?? 0) === 0)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isComplete = currentStepIndex >= steps.length

  // Mostra a mensagem da Ori do step atual após typing delay.
  // Efeito de APRESENTAÇÃO (anima a Ori "digitando") — não dispara navegação
  // nem trabalho de evento; por isso vive num Effect e não num handler.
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
    }, typingDelay)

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

      // Substitui qualquer resposta anterior deste step (caso de edição) e
      // remove tudo que vinha depois — depois recoloca a resposta atualizada.
      setMessages((prev) => {
        const semEsse = prev.filter((m) => !(m.sender === 'user' && m.stepId === step.id))
        return [...semEsse, { sender: 'user', text: value, stepId: step.id }]
      })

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

  // #1 — voltar/editar: reabre uma pergunta já respondida. Mantém as mensagens
  // até (e incluindo) a pergunta-alvo da Ori, descarta a resposta do usuário
  // para aquele step e tudo que veio depois, e reposiciona o índice. Só anda
  // para trás (não há edição "para frente").
  const goToStep = useCallback((index: number) => {
    if (index < 0) return
    setCurrentStepIndex((cur) => {
      if (index >= cur) return cur
      const stepIndexOf = (id?: string) => steps.findIndex((s) => s.id === id)
      setMessages((prev) =>
        prev.filter((m) => {
          const si = stepIndexOf(m.stepId)
          if (si === -1) return true // contexto/legado sem stepId → preserva
          if (si < index) return true
          if (si === index && m.sender === 'ori') return true // mantém a pergunta
          return false
        })
      )
      return index
    })
    setIsTyping(false)
    setError(null)
  }, [steps])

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
    goToStep,
    reset,
  }
}
