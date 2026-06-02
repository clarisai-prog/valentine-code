'use client'

import { useMemo } from 'react'
import WizardShell from '@/app/criar/_components/WizardShell'
import ChatTranscript from '@/app/criar/_components/chat/ChatTranscript'
import ChatComposer from '@/app/criar/_components/chat/ChatComposer'
import QuickReplies, { type QuickReplyOption } from '@/app/criar/_components/chat/QuickReplies'
import TextFieldComSkip from '@/app/criar/_components/fields/TextFieldComSkip'
import { useWizardChat } from '@/app/criar/_hooks/useWizardChat'
import type { ConversationStep } from '@/hooks/useConversationFlow'
import { TOTAL_STEPS, type WizardData, type MomentoTipo } from '@/app/criar/_hooks/useWizard'
import { OPCOES_PRINCIPAIS, SUB_PEDIDO, SUB_DATA, oriReacaoMomento } from '@/app/criar/_data/momento'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function StepMomento({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const tipo = data.momento_tipo
  const subtipo = data.momento_subtipo

  const subOpcoes: QuickReplyOption[] = tipo === 'pedido_especial' ? SUB_PEDIDO
    : tipo === 'comemorar_data' ? SUB_DATA
    : []

  // Detalhe respondido? (subtipo escolhido, ou texto preenchido no caso "outro")
  const detalheValid = tipo === 'outro'
    ? data.momento_outro_texto.trim().length > 0
    : subtipo !== ''
  const valid = tipo !== '' && detalheValid

  // Lista de perguntas COMPUTADA do estado (motor é linear; a lista é condicional).
  const conversationSteps = useMemo<ConversationStep[]>(() => {
    const steps: ConversationStep[] = [{ id: 'tipo', oriMessage: oriReacaoMomento('') }]
    if (tipo) steps.push({ id: 'detalhe', oriMessage: oriReacaoMomento(tipo) })
    if (tipo && detalheValid) steps.push({ id: 'fim', oriMessage: 'Perfeita escolha! Bora dar vida a isso 💜' })
    return steps
  }, [tipo, detalheValid])

  const chat = useWizardChat('momento', conversationSteps, update, data.chat_estado?.momento)
  const { messages, isTyping, error, currentStep, submitAnswer, goToStep, reducedMotion } = chat

  // ── Handlers (avanço dirigido por evento, não por Effect) ──────────────────
  function pickTipo(id: string) {
    const t = id as MomentoTipo
    const label = OPCOES_PRINCIPAIS.find((o) => o.id === t)?.label ?? id
    update({ momento_tipo: t, momento_subtipo: '', momento_outro_texto: '' })
    submitAnswer(label)
  }

  function pickSub(id: string) {
    const label = subOpcoes.find((o) => o.id === id)?.label ?? id
    update({ momento_subtipo: id })
    submitAnswer(label)
  }

  function submitOutro() {
    if (data.momento_outro_texto.trim().length === 0) return
    submitAnswer(data.momento_outro_texto.trim())
  }

  // ── Input da pergunta atual ────────────────────────────────────────────────
  function renderInput() {
    if (!currentStep) return null
    if (currentStep.id === 'tipo') {
      return (
        <QuickReplies
          options={OPCOES_PRINCIPAIS}
          selectedId={tipo || undefined}
          onSelect={pickTipo}
          reducedMotion={reducedMotion}
          columns={1}
        />
      )
    }
    if (currentStep.id === 'detalhe') {
      if (tipo === 'outro') {
        return (
          <TextFieldComSkip
            value={data.momento_outro_texto}
            onChange={(v) => update({ momento_outro_texto: v })}
            onSubmit={submitOutro}
            ariaLabel="Descreva o momento que torna esse presente especial"
            placeholder="Ex: uma despedida, um reencontro, um sonho realizado…"
            maxLength={200}
          />
        )
      }
      return (
        <QuickReplies
          options={subOpcoes}
          selectedId={subtipo || undefined}
          onSelect={pickSub}
          reducedMotion={reducedMotion}
          columns={2}
        />
      )
    }
    return null
  }

  return (
    <WizardShell step={1} totalSteps={TOTAL_STEPS} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="flex flex-col h-[calc(100dvh-300px)] min-h-[420px]">
        <ChatTranscript
          messages={messages}
          isTyping={isTyping}
          error={error}
          reducedMotion={reducedMotion}
          onEditStep={(stepId) => {
            const idx = conversationSteps.findIndex((s) => s.id === stepId)
            if (idx >= 0) goToStep(idx)
          }}
        />
        <ChatComposer onAdvance={onNext} canAdvance={valid}>
          {renderInput()}
        </ChatComposer>
      </div>
    </WizardShell>
  )
}
