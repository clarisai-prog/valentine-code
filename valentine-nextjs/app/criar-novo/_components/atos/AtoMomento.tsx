'use client'

// Ato 1 — O Momento + Identidade (narrativa P1–P3).
// Funde, num só ato conversacional: momento (P1) · nome (P2) · apelido (opcional) ·
// quando começou + ODÔMETRO de dias (P3). Corta `momento_subtipo` (decisão Carol).
// Reusa o motor (useWizardChat) e os componentes de chat/fields do wizard atual —
// só a casca (WizardShellNovo) e a copy mudam.

import { useMemo } from 'react'
import WizardShellNovo from '@/app/criar-novo/_components/WizardShellNovo'
import ChatTranscript from '@/app/criar/_components/chat/ChatTranscript'
import ChatComposer from '@/app/criar/_components/chat/ChatComposer'
import QuickReplies from '@/app/criar/_components/chat/QuickReplies'
import TextFieldComSkip from '@/app/criar/_components/fields/TextFieldComSkip'
import DateField from '@/app/criar/_components/fields/DateField'
import { useWizardChat } from '@/app/criar/_hooks/useWizardChat'
import type { ConversationStep } from '@/hooks/useConversationFlow'
import type { WizardData, MomentoTipo } from '@/app/criar/_hooks/useWizard'
import { OPCOES_PRINCIPAIS } from '@/app/criar/_data/momento'
import Odometro from '@/app/criar-novo/_components/Odometro'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
function fmtData(iso: string): string {
  if (!iso) return iso
  const [, m, d] = iso.split('-')
  const mi = parseInt(m, 10)
  return mi && d ? `${parseInt(d, 10)} ${MES[mi - 1]}` : iso
}
function diasDesde(iso: string): number | null {
  if (!iso) return null
  const t = new Date(`${iso}T00:00:00`).getTime()
  if (isNaN(t)) return null
  const d = Math.floor((Date.now() - t) / 86_400_000)
  return d >= 0 ? d : null
}
function hojeISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export default function AtoMomento({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const nome = data.nome_destinatario.trim()
  const nomeValid = nome.length >= 2
  const marcoValid = data.marco_zero_data.trim().length > 0
  const dias = useMemo(() => diasDesde(data.marco_zero_data), [data.marco_zero_data])
  const valid = data.momento_tipo !== '' && nomeValid && marcoValid

  const conversationSteps = useMemo<ConversationStep[]>(() => [
    { id: 'tipo', oriMessage: 'Esse presente é pra celebrar algo especial… ou pra marcar um momento importante?' },
    {
      id: 'nome',
      oriMessage: 'Entendi. Então precisa ser inesquecível. Pra começar: como você chama essa pessoa especial?',
      validate: (v) => v.trim().length >= 2,
      errorMessage: 'Preciso de pelo menos 2 letras pra esse nome 💜',
    },
    { id: 'apelido', oriMessage: `Tem um jeitinho carinhoso de chamar ${data.nome_destinatario || 'ela(ele)'}?` },
    {
      id: 'marco_zero',
      oriMessage: 'E quando tudo começou entre vocês?',
      validate: (v) => v.trim().length > 0,
      errorMessage: 'Preciso saber quando essa história começou 💜',
    },
    {
      id: 'fim',
      oriMessage: dias != null
        ? 'Olha quanta história vocês já construíram…'
        : 'Que começo lindo de história.',
    },
  ], [data.nome_destinatario, dias])

  const chat = useWizardChat('momento', conversationSteps, update, data.chat_estado?.momento)
  const { messages, isTyping, error, currentStep, submitAnswer, goToStep, reducedMotion } = chat

  function pickTipo(id: string) {
    const t = id as MomentoTipo
    const label = OPCOES_PRINCIPAIS.find((o) => o.id === t)?.label ?? id
    update({ momento_tipo: t, momento_subtipo: '', momento_outro_texto: '' })
    submitAnswer(label)
  }

  function renderInput() {
    if (!currentStep) return null
    switch (currentStep.id) {
      case 'tipo':
        return (
          <QuickReplies
            options={OPCOES_PRINCIPAIS}
            selectedId={data.momento_tipo || undefined}
            onSelect={pickTipo}
            reducedMotion={reducedMotion}
            columns={1}
          />
        )
      case 'nome':
        return (
          <TextFieldComSkip
            value={data.nome_destinatario}
            onChange={(v) => update({ nome_destinatario: v })}
            onSubmit={() => submitAnswer(data.nome_destinatario.trim())}
            ariaLabel="Nome da pessoa especial"
            placeholder="Nome da pessoa especial"
            maxLength={100}
            sendLabel="Continuar →"
          />
        )
      case 'apelido':
        return (
          <TextFieldComSkip
            value={data.apelido_destinatario}
            onChange={(v) => update({ apelido_destinatario: v })}
            onSubmit={() => submitAnswer(data.apelido_destinatario.trim() || '(sem apelido)')}
            onSkip={() => { update({ apelido_destinatario: '' }); submitAnswer('Pular') }}
            ariaLabel="Apelido carinhoso"
            placeholder="Ex: Mozão, Amor, Bê…"
            maxLength={50}
          />
        )
      case 'marco_zero':
        return (
          <div className="space-y-2.5 max-w-md">
            <DateField
              value={data.marco_zero_data}
              onChange={(v) => update({ marco_zero_data: v })}
              ariaLabel="Data em que tudo começou"
              max={hojeISO()}
              hint="Obrigatório"
            />
            <button
              type="button"
              onClick={() => { if (marcoValid) submitAnswer(fmtData(data.marco_zero_data)) }}
              disabled={!marcoValid}
              className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all disabled:opacity-40 hover:-translate-y-0.5"
              style={{ backgroundColor: marcoValid ? 'var(--wiz-rose)' : 'var(--wiz-border)', boxShadow: marcoValid ? '0 4px 16px rgba(201,122,142,0.35)' : 'none' }}
            >
              Confirmar →
            </button>
          </div>
        )
      case 'fim':
        return dias != null ? <Odometro dias={dias} /> : null
      default:
        return null
    }
  }

  return (
    <WizardShellNovo atoIndex={1} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="flex flex-col flex-1 min-h-[60dvh] py-2">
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
        {/* O "Continuar" do rodapé só no fechamento — durante a conversa, cada
            campo tem seu próprio botão (evita botão de avançar duplicado). */}
        <ChatComposer onAdvance={(!currentStep || currentStep.id === 'fim') ? onNext : undefined} canAdvance={valid}>
          {renderInput()}
        </ChatComposer>
      </div>
    </WizardShellNovo>
  )
}
