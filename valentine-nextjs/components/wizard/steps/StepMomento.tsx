'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/components/wizard/WizardShell'
import OriChatBubble from '@/components/wizard/OriChatBubble'
import UserChatBubble from '@/components/wizard/UserChatBubble'
import OriTypingIndicator from '@/components/wizard/OriTypingIndicator'
import { useConversationFlow } from '@/hooks/useConversationFlow'
import { TOTAL_STEPS, type WizardData, type MomentoTipo, type MomentoSubtipoPedido, type MomentoSubtipoData } from '@/hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  saving?: boolean
}

const OPCOES_PRINCIPAIS: { id: MomentoTipo; emoji: string; label: string; desc: string }[] = [
  { id: 'pedido_especial', emoji: '💍', label: 'Pedido especial', desc: 'Namoro, casamento, desculpas, reconciliação...' },
  { id: 'comemorar_data', emoji: '🎉', label: 'Comemorar uma data', desc: 'Aniversário, mêsversário, Dia dos Namorados...' },
  { id: 'outro', emoji: '✨', label: 'Outro momento', desc: 'Conta rapidamente o que torna isso especial' },
]

const SUB_PEDIDO: { id: MomentoSubtipoPedido; label: string }[] = [
  { id: 'namoro', label: '💌 Pedido de namoro' },
  { id: 'casamento', label: '💍 Proposta de casamento' },
  { id: 'desculpas', label: '🙏 Pedido de desculpas' },
  { id: 'reconciliacao', label: '🤝 Reconciliação' },
  { id: 'surpresa', label: '🎁 Surpresa especial' },
  { id: 'outro', label: '✏️ Outro' },
]

const SUB_DATA: { id: MomentoSubtipoData; label: string }[] = [
  { id: 'aniversario_namoro', label: '💑 Aniversário de namoro' },
  { id: 'mesversario', label: '📅 Mêsversário' },
  { id: 'aniversario_pessoa', label: '🎂 Aniversário dela(dele)' },
  { id: 'dia_namorados', label: '💝 Dia dos Namorados' },
  { id: 'primeira_viagem', label: '✈️ Primeira viagem juntos' },
  { id: 'data_especial', label: '📌 Data especial do casal' },
  { id: 'outro', label: '✏️ Outra data' },
]

function oriReacaoMomento(tipo: MomentoTipo | ''): string {
  switch (tipo) {
    case 'pedido_especial':
      return 'Entendi… então isso aqui precisa ser inesquecível.'
    case 'comemorar_data':
      return 'Agora quero entender qual capítulo da história de vocês estamos celebrando.'
    case 'outro':
      return 'Me conta rapidamente o que torna esse momento tão importante.'
    default:
      return 'Esse presente é para celebrar algo especial… ou mudar um momento importante?'
  }
}

export default function StepMomento({ data, update, onNext, onBack, saving }: Props) {
  const chatRef = useRef<HTMLDivElement>(null)
  const [textInput, setTextInput] = useState(data.momento_outro_texto || '')

  const tipo = data.momento_tipo
  const subtipo = data.momento_subtipo

  const subOpcoes = tipo === 'pedido_especial' ? SUB_PEDIDO
    : tipo === 'comemorar_data' ? SUB_DATA
    : []

  // Steps de conversação
  const conversationSteps = [
    { id: 'intro', oriMessage: oriReacaoMomento('') },
    { id: 'tipo', oriMessage: 'Qual desses momentos?' },
    ...(tipo && tipo !== 'outro' && subOpcoes.length > 0
      ? [{ id: 'subtipo', oriMessage: oriReacaoMomento(tipo) }]
      : []),
    ...(tipo === 'outro'
      ? [{
          id: 'outro_texto',
          oriMessage: oriReacaoMomento('outro'),
          validate: (v: string) => v.trim().length > 0,
          errorMessage: 'Descreva o momento para continuarmos.',
        }]
      : []),
    { id: 'encerramento', oriMessage: 'Perfeito escolha! Vamos em frente 💜' },
  ]

  const {
    messages,
    currentStepIndex,
    isTyping,
    isComplete,
    error,
    submitAnswer,
  } = useConversationFlow(conversationSteps)

  // Scroll automático
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, currentStepIndex, isTyping])

  function selecionarTipo(t: MomentoTipo) {
    const novoTipo = tipo === t ? '' : t
    update({
      momento_tipo: novoTipo,
      momento_subtipo: '',
      momento_outro_texto: '',
    })
    setTextInput('')

    if (novoTipo) {
      submitAnswer(OPCOES_PRINCIPAIS.find((o) => o.id === novoTipo)?.label || novoTipo)
    }
  }

  function selecionarSub(s: string) {
    update({ momento_subtipo: subtipo === s ? '' : s })
    const label = subOpcoes.find((o) => o.id === s)?.label || s
    if (subtipo !== s) {
      submitAnswer(label)
    }
  }

  const valid = tipo !== '' && (tipo === 'outro' ? data.momento_outro_texto.trim().length > 0 : subtipo !== '')

  function renderCurrentInput() {
    const step = conversationSteps[currentStepIndex]
    if (!step || isComplete) return null

    switch (step.id) {
      case 'intro':
        return (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="mt-2 space-y-3">
            <div className="space-y-3">
              {OPCOES_PRINCIPAIS.map(({ id, emoji, label, desc }) => {
                const ativo = tipo === id
                return (
                  <button
                    key={id}
                    onClick={() => selecionarTipo(id)}
                    className="w-full text-left rounded-xl px-5 py-4 border transition-all hover:opacity-80"
                    style={{
                      background: ativo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                      borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{emoji}</span>
                      <div className="flex-1">
                        <div className="text-sm font-semibold" style={{ color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>{label}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{desc}</div>
                      </div>
                      <div
                        className="w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0"
                        style={{
                          borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                          background: ativo ? 'var(--wiz-rose)' : 'transparent',
                        }}
                      >
                        {ativo && <span className="text-white text-xs">✓</span>}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )

      case 'tipo':
        return (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="mt-2 space-y-3">
            <div className="space-y-3">
              {OPCOES_PRINCIPAIS.map(({ id, emoji, label, desc }) => {
                const ativo = tipo === id
                return (
                  <button
                    key={id}
                    onClick={() => selecionarTipo(id)}
                    className="w-full text-left rounded-xl px-5 py-4 border transition-all hover:opacity-80"
                    style={{
                      background: ativo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                      borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{emoji}</span>
                      <div className="flex-1">
                        <div className="text-sm font-semibold" style={{ color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>{label}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{desc}</div>
                      </div>
                      <div
                        className="w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0"
                        style={{
                          borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                          background: ativo ? 'var(--wiz-rose)' : 'transparent',
                        }}
                      >
                        {ativo && <span className="text-white text-xs">✓</span>}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )

      case 'subtipo':
        return (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="mt-2 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {subOpcoes.map(({ id, label }) => {
                const ativo = subtipo === id
                return (
                  <button
                    key={id}
                    onClick={() => selecionarSub(id)}
                    className="py-2.5 px-3 rounded-xl text-xs font-medium border text-left transition-all hover:opacity-80"
                    style={{
                      background: ativo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                      borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                      color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                      fontWeight: ativo ? 600 : 400,
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            {subtipo && (
              <button
                onClick={() => submitAnswer(subOpcoes.find((o) => o.id === subtipo)?.label || subtipo)}
                className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--wiz-rose)',
                  boxShadow: '0 4px 16px rgba(209, 138, 158, 0.35)',
                }}
              >
                Confirmar
              </button>
            )}
          </motion.div>
        )

      case 'outro_texto':
        return (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="mt-2 space-y-2 max-w-md">
            <input
              type="text"
              placeholder="Ex: uma despedida, um reencontro, um sonho realizado..."
              maxLength={200}
              value={textInput}
              onChange={(e) => {
                setTextInput(e.target.value)
                update({ momento_outro_texto: e.target.value })
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && textInput.trim().length > 0) {
                  submitAnswer(textInput)
                }
              }}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
              style={{
                backgroundColor: 'var(--wiz-input-bg)',
                border: '1.5px solid var(--wiz-border)',
                color: 'var(--wiz-text)',
              }}
            />
            <button
              onClick={() => { if (textInput.trim().length > 0) submitAnswer(textInput) }}
              disabled={textInput.trim().length === 0}
              className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: textInput.trim().length > 0 ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                boxShadow: textInput.trim().length > 0 ? '0 4px 16px rgba(209, 138, 158, 0.35)' : 'none',
              }}
            >
              Enviar
            </button>
          </motion.div>
        )

      case 'encerramento':
        return (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="mt-2">
            <button
              onClick={onNext}
              disabled={!valid}
              className="rounded-xl px-8 py-3 text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: valid ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                boxShadow: valid ? '0 4px 16px rgba(209, 138, 158, 0.35)' : 'none',
              }}
            >
              Continuar →
            </button>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <WizardShell
      step={1}
      totalSteps={TOTAL_STEPS}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={!valid}
      saving={saving}
      nextLabel="Continuar →"
    >
      <div className="flex flex-col h-[calc(100vh-280px)] min-h-[400px]">
        <div ref={chatRef} className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4" style={{ scrollBehavior: 'smooth' }}>
          {messages.map((msg, i) =>
            msg.sender === 'ori' ? (
              <OriChatBubble key={i} message={msg.text} animate={false} showAvatar={i === 0 || messages[i - 1]?.sender !== 'ori'} />
            ) : (
              <UserChatBubble key={i} text={msg.text} type="choice" />
            )
          )}
          {isTyping && <OriTypingIndicator />}

          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 items-end max-w-[90%]">
                <div className="w-8 flex-shrink-0" />
                <div className="rounded-2xl rounded-tl-none px-4 py-2.5 text-sm" style={{ backgroundColor: 'rgba(209, 138, 158, 0.12)', border: '1px solid var(--wiz-rose)', color: 'var(--wiz-rose-dark)' }}>
                  {error}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="pt-2 border-t" style={{ borderColor: 'var(--wiz-border)' }}>
          {renderCurrentInput()}
        </div>
      </div>
    </WizardShell>
  )
}
