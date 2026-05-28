'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import OriChatBubble from '@/app/criar/_components/OriChatBubble'
import UserChatBubble from '@/app/criar/_components/UserChatBubble'
import OriTypingIndicator from '@/app/criar/_components/OriTypingIndicator'
import { useAstrologia } from '@/hooks/useAstrologia'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { useProfile } from '@/hooks/useProfile'
import { useConversationFlow } from '@/hooks/useConversationFlow'
import { TOTAL_STEPS, type WizardData } from '@/app/criar/_hooks/useWizard'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
const MESES_BR = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez']

function formatDateDisplay(iso: string): string {
  if (!iso) return iso
  const [, month, day] = iso.split('-')
  const m = parseInt(month, 10)
  if (!m || !day) return iso
  return `${parseInt(day, 10)} ${MESES_BR[m - 1]}`
}

function formatBirthdayDisplay(mmdd: string): string {
  if (!mmdd) return 'Pular'
  const [mm, dd] = mmdd.split('-')
  const m = parseInt(mm, 10)
  if (!m || !dd) return 'Pular'
  return `${parseInt(dd, 10)} ${MESES_BR[m - 1]}`
}

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

function countdownInfo(dateStr: string): { text: string; urgency: 'proximo' | 'breve' | 'futuro' | null } | null {
  if (!dateStr) return null
  const target = new Date(`${dateStr}T00:00:00`)
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  if (isNaN(diff) || diff < 0) return null
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return { text: 'Hoje! 🎉', urgency: 'proximo' }
  if (days === 1) return { text: 'Amanhã 🌅', urgency: 'proximo' }
  if (days < 7) return { text: `Em ${days} dias`, urgency: 'proximo' }
  if (days <= 30) return { text: `Em ${days} dias`, urgency: 'breve' }
  return { text: `Em ${days} dias`, urgency: 'futuro' }
}

const inputClass = 'w-full rounded-xl px-4 py-3 text-sm outline-none transition-all'
const fieldStyle: React.CSSProperties = {
  backgroundColor: 'var(--wiz-input-bg)',
  border: '1.5px solid var(--wiz-border)',
  color: 'var(--wiz-text)',
}

export default function StepHistoria({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const profile = useProfile()
  const chatRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const profileMsgTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Estados locais de inputs
  const [criMes, setCriMes] = useState(() => data.nasc_criador?.split('-')[0] ?? '')
  const [criDia, setCriDia] = useState(() => data.nasc_criador?.split('-')[1] ?? '')
  const [destMes, setDestMes] = useState(() => data.nasc_destinatario?.split('-')[0] ?? '')
  const [destDia, setDestDia] = useState(() => data.nasc_destinatario?.split('-')[1] ?? '')

  const [textInput, setTextInput] = useState('')
  const [savedProfileMsg, setSavedProfileMsg] = useState(false)
  const [marcoTouched, setMarcoTouched] = useState(false)

  const signoDest = useAstrologia(data.nasc_destinatario)
  const signoCri = useAstrologia(data.nasc_criador)
  const countdown = useMemo(() => countdownInfo(data.data_entrega), [data.data_entrega])
  const oriBase = useOriReacoes('historia', data.momento_tipo)

  // Pré-preencher do perfil
  const didPrefill = useRef(false)
  useEffect(() => {
    if (profile.loading || didPrefill.current) return
    didPrefill.current = true
    const patch: Partial<WizardData> = {}
    if (!data.nome_criador && profile.fullName) patch.nome_criador = profile.fullName
    if (!data.nasc_criador && profile.nascDiaMes) {
      patch.nasc_criador = profile.nascDiaMes
      const [mm = '', dd = ''] = profile.nascDiaMes.split('-')
      setCriMes(mm)
      setCriDia(dd)
    }
    if (Object.keys(patch).length > 0) update(patch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.loading, profile.fullName, profile.nascDiaMes])

  // Scroll automático do chat
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [])

  function scrollToBottom() {
    if (chatRef.current) {
      chatRef.current.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
    }
  }

  // Helpers para atualizar aniversários
  function handleCriMes(mes: string) {
    setCriMes(mes)
    update({ nasc_criador: mes && criDia ? `${mes}-${criDia}` : '' })
  }
  function handleCriDia(dia: string) {
    setCriDia(dia)
    update({ nasc_criador: criMes && dia ? `${criMes}-${dia}` : '' })
  }
  function handleDestMes(mes: string) {
    setDestMes(mes)
    update({ nasc_destinatario: mes && destDia ? `${mes}-${destDia}` : '' })
  }
  function handleDestDia(dia: string) {
    setDestDia(dia)
    update({ nasc_destinatario: destMes && dia ? `${destMes}-${dia}` : '' })
  }

  // Configuração dos steps de conversação
  const conversationSteps = useMemo(() => {
    const steps = [
      { id: 'intro', oriMessage: `${oriBase} Vamos contar essa história? 💜` },
      {
        id: 'nome_destinatario',
        oriMessage: 'Como você chama essa pessoa especial?',
        validate: (v: string) => v.trim().length >= 2,
        errorMessage: 'Ops, preciso de pelo menos 2 letras para esse nome funcionar 💜',
      },
      {
        id: 'apelido_destinatario',
        oriMessage: 'Tem um apelido carinhoso?',
      },
      {
        id: 'marco_zero',
        oriMessage: 'Quando tudo começou entre vocês?',
        validate: (v: string) => v.trim().length > 0,
        errorMessage: 'Preciso saber quando vocês se conheceram para contar essa história direito 💜',
      },
      {
        id: 'nasc_criador',
        oriMessage: 'Qual é o seu aniversário?',
      },
      {
        id: 'nasc_destinatario',
        oriMessage: `E o aniversário de ${data.nome_destinatario || 'seu amor'}?`,
      },
      {
        id: 'cidade',
        oriMessage: 'Onde vocês se conheceram?',
      },
      {
        id: 'como_conheceram',
        oriMessage: 'Conta rapidinho como foi o início…',
      },
      {
        id: 'data_entrega',
        oriMessage: 'Quando pretende presentear seu amor?',
      },
      {
        id: 'encerramento',
        oriMessage: `Perfeito${data.nome_destinatario ? ', ' + data.nome_destinatario : ''}! Sua história tá linda 💜`,
      },
    ]
    return steps
  }, [oriBase, data.nome_destinatario])

  // Captura o estado salvo UMA VEZ na montagem (useRef evita o loop circular
  // onde o useEffect de persistência invalida a condição do auto-avanço)
  const initialSavedChat = useRef(data.chat_estado?.historia)
  const savedChat = initialSavedChat.current

  const {
    messages,
    currentStepIndex,
    isTyping,
    isComplete,
    error,
    submitAnswer,
    goToNext,
  } = useConversationFlow(conversationSteps, savedChat)

  // Persiste estado da conversação no WizardData
  useEffect(() => {
    const estado = { messages, currentStepIndex, isComplete }
    update({ chat_estado: { ...data.chat_estado, historia: estado } })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, currentStepIndex, isComplete])

  // Scroll após mudanças no chat
  useEffect(() => {
    scrollToBottom()
  }, [messages, currentStepIndex, isTyping])

  // Focus no input quando a pergunta aparece
  useEffect(() => {
    if (!isTyping && !isComplete) {
      const timer = setTimeout(() => {
        inputRef.current?.focus()
        textareaRef.current?.focus()
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [isTyping, currentStepIndex, isComplete])

  // Validação global do step
  const valid = data.nome_destinatario.trim().length >= 2 && data.marco_zero_data.trim().length > 0

  // Avanço automático no intro (sem input) — só se não havia estado salvo na montagem
  useEffect(() => {
    if (currentStepIndex === 0 && !isTyping && !initialSavedChat.current) {
      const timer = setTimeout(() => goToNext(), 600)
      return () => clearTimeout(timer)
    }
  // initialSavedChat.current é estável (ref) — não precisa estar nas deps
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStepIndex, isTyping, goToNext])

  // Avanço automático no encerramento (último step, sem input)
  useEffect(() => {
    const isLastStep = currentStepIndex === conversationSteps.length - 1
    if (isLastStep && !isTyping) {
      const timer = setTimeout(() => goToNext(), 800)
      return () => clearTimeout(timer)
    }
  }, [currentStepIndex, isTyping, goToNext, conversationSteps.length])

  // Avanço automático quando conversação termina — só se foi completada nessa sessão
  const justCompletedRef = useRef(false)
  useEffect(() => {
    if (isComplete && !savedChat?.isComplete) {
      justCompletedRef.current = true
    }
    if (isComplete && justCompletedRef.current) {
      advanceTimerRef.current = setTimeout(() => handleNext(), 1200)
    }
    return () => { if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current) }
  }, [isComplete])

  // Limpa timers pendentes ao desmontar
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current)
      if (profileMsgTimerRef.current) clearTimeout(profileMsgTimerRef.current)
    }
  }, [])

  async function handleNext() {
    if (profile.email && (data.nome_criador !== profile.fullName || data.nasc_criador !== profile.nascDiaMes)) {
      try {
        await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: data.nome_criador || undefined,
            nasc_dia_mes: data.nasc_criador || undefined,
          }),
        })
        setSavedProfileMsg(true)
        if (profileMsgTimerRef.current) clearTimeout(profileMsgTimerRef.current)
        profileMsgTimerRef.current = setTimeout(() => setSavedProfileMsg(false), 3000)
      } catch { /* ignore */ }
    }
    onNext()
  }

  // ─── Renderização dos inputs por step ───
  function renderCurrentInput() {
    const step = conversationSteps[currentStepIndex]
    if (!step || isComplete) return null

    switch (step.id) {
      case 'intro':
        return null

      case 'nome_destinatario':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 max-w-md"
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Nome da pessoa especial"
              maxLength={100}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && textInput.trim().length >= 2) {
                  update({ nome_destinatario: textInput })
                  submitAnswer(textInput)
                  setTextInput('')
                }
              }}
              onBlur={() => {
                if (textInput.trim().length >= 2) {
                  update({ nome_destinatario: textInput })
                  submitAnswer(textInput)
                  setTextInput('')
                }
              }}
              className={inputClass}
              style={fieldStyle}
            />
          </motion.div>
        )

      case 'apelido_destinatario':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 max-w-md"
          >
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                placeholder="Ex: Mozão, Amor, Princesa..."
                maxLength={50}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    update({ apelido_destinatario: textInput })
                    submitAnswer(textInput || '(sem apelido)')
                    setTextInput('')
                  }
                }}
                className={inputClass}
                style={fieldStyle}
              />
              <button
                onClick={() => {
                  update({ apelido_destinatario: '' })
                  submitAnswer('Pular')
                  setTextInput('')
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded-md transition-all hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                pular
              </button>
            </div>
          </motion.div>
        )

      case 'marco_zero':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-2.5 max-w-md"
          >
            <input
              type="date"
              className={inputClass}
              style={{ ...fieldStyle, colorScheme: 'light' }}
              value={data.marco_zero_data}
              onChange={(e) => { update({ marco_zero_data: e.target.value }); setMarcoTouched(true) }}
            />
            {marcoTouched && !data.marco_zero_data && (
              <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>
                Selecione a data em que vocês se conheceram.
              </p>
            )}
            <button
              onClick={() => {
                if (!data.marco_zero_data) { setMarcoTouched(true); return }
                submitAnswer(formatDateDisplay(data.marco_zero_data))
              }}
              disabled={!data.marco_zero_data}
              className="w-full rounded-xl py-3 text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5"
              style={{
                backgroundColor: data.marco_zero_data ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                color: data.marco_zero_data ? '#FFFFFF' : 'var(--wiz-muted)',
                boxShadow: data.marco_zero_data ? '0 4px 16px rgba(201, 122, 142, 0.35)' : 'none',
              }}
            >
              Confirmar →
            </button>
          </motion.div>
        )

      case 'nasc_criador':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-2.5 max-w-md"
          >
            <div className="flex gap-2">
              <select
                value={criMes}
                onChange={(e) => handleCriMes(e.target.value)}
                className={inputClass}
                style={fieldStyle}
                aria-label="Mês do seu aniversário"
              >
                <option value="">Mês</option>
                {MESES.map((m, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{m}</option>
                ))}
              </select>
              <select
                value={criDia}
                onChange={(e) => handleCriDia(e.target.value)}
                className={inputClass + ' w-24'}
                style={fieldStyle}
                aria-label="Dia do seu aniversário"
              >
                <option value="">Dia</option>
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
                ))}
              </select>
            </div>
            {signoCri && (
              <div className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium"
                style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}>
                {signoCri.nome}
              </div>
            )}
            <div className="flex items-center gap-3">
              <button
                onClick={() => { update({ nasc_criador: '' }); setCriMes(''); setCriDia(''); submitAnswer('Pular') }}
                className="text-xs px-3 py-1.5 rounded-md transition-all hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                pular
              </button>
              {criMes && criDia && (
                <button
                  onClick={() => submitAnswer(formatBirthdayDisplay(data.nasc_criador))}
                  className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
                  style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
                >
                  Confirmar →
                </button>
              )}
            </div>
          </motion.div>
        )

      case 'nasc_destinatario':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-2.5 max-w-md"
          >
            <div className="flex gap-2">
              <select
                value={destMes}
                onChange={(e) => handleDestMes(e.target.value)}
                className={inputClass}
                style={fieldStyle}
                aria-label="Mês de aniversário"
              >
                <option value="">Mês</option>
                {MESES.map((m, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{m}</option>
                ))}
              </select>
              <select
                value={destDia}
                onChange={(e) => handleDestDia(e.target.value)}
                className={inputClass + ' w-24'}
                style={fieldStyle}
                aria-label="Dia de aniversário"
              >
                <option value="">Dia</option>
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
                ))}
              </select>
            </div>
            {signoDest && (
              <div className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium"
                style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}>
                {signoDest.nome}
              </div>
            )}
            <div className="flex items-center gap-3">
              <button
                onClick={() => { update({ nasc_destinatario: '' }); setDestMes(''); setDestDia(''); submitAnswer('Pular') }}
                className="text-xs px-3 py-1.5 rounded-md transition-all hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                pular
              </button>
              {destMes && destDia && (
                <button
                  onClick={() => submitAnswer(formatBirthdayDisplay(data.nasc_destinatario))}
                  className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
                  style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
                >
                  Confirmar →
                </button>
              )}
            </div>
          </motion.div>
        )

      case 'cidade':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 max-w-md"
          >
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                placeholder="Ex: São Paulo, Rio de Janeiro..."
                maxLength={100}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    update({ cidade_encontro: textInput })
                    submitAnswer(textInput || '(sem cidade)')
                    setTextInput('')
                  }
                }}
                onBlur={() => {
                  update({ cidade_encontro: textInput })
                  submitAnswer(textInput || '(sem cidade)')
                  setTextInput('')
                }}
                className={inputClass}
                style={fieldStyle}
              />
              <button
                onClick={() => {
                  update({ cidade_encontro: '' })
                  submitAnswer('Pular')
                  setTextInput('')
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded-md transition-all hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                pular
              </button>
            </div>
          </motion.div>
        )

      case 'como_conheceram':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 max-w-md"
          >
            <textarea
              ref={textareaRef}
              rows={3}
              placeholder="Conta a história do início..."
              maxLength={300}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  update({ como_conheceram: textInput })
                  submitAnswer(textInput || '(sem história)')
                  setTextInput('')
                }
              }}
              className={inputClass + ' resize-none'}
              style={fieldStyle}
            />
            <div className="flex items-center justify-between mt-1">
              <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{textInput.length}/300</p>
              <button
                onClick={() => {
                  update({ como_conheceram: '' })
                  submitAnswer('Pular')
                  setTextInput('')
                }}
                className="text-xs px-2 py-1 rounded-md transition-all hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                pular
              </button>
            </div>
            {textInput.trim().length > 0 && (
              <button
                onClick={() => {
                  update({ como_conheceram: textInput })
                  submitAnswer(textInput)
                  setTextInput('')
                }}
                className="w-full mt-2 rounded-xl py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--wiz-rose)',
                  boxShadow: '0 4px 16px rgba(201, 122, 142, 0.35)',
                }}
              >
                Enviar →
              </button>
            )}
          </motion.div>
        )

      case 'data_entrega':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 max-w-md"
          >
            <div className="relative">
              <input
                type="date"
                className={inputClass}
                style={{ ...fieldStyle, colorScheme: 'light' }}
                value={data.data_entrega}
                onChange={(e) => update({ data_entrega: e.target.value })}
                onBlur={() => {
                  submitAnswer(data.data_entrega || '(sem data)')
                }}
              />
              <button
                onClick={() => {
                  update({ data_entrega: '' })
                  submitAnswer('Pular')
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded-md transition-all hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                pular
              </button>
            </div>
            {countdown && (
              <p className="text-xs font-medium mt-1.5" style={{ color: 'var(--wiz-rose)' }}>
                {countdown.text}
              </p>
            )}
          </motion.div>
        )

      case 'encerramento':
        return null

      default:
        return null
    }
  }

  return (
    <WizardShell
      step={2}
      totalSteps={TOTAL_STEPS}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      saving={saving}
    >
      <div className="flex flex-col h-[calc(100vh-280px)] min-h-[400px]">
        {/* Área de mensagens */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4"
          style={{ scrollBehavior: 'smooth' }}
        >
          {/* Contexto do step anterior — continuidade conversacional */}
          {(() => {
            const ctx = data.chat_estado?.momento?.messages
            if (!ctx || ctx.length === 0) return null
            const tail = ctx.slice(-2)
            return (
              <>
                <div className="space-y-3" style={{ opacity: 0.38, pointerEvents: 'none' }}>
                  {tail.map((msg, i) =>
                    msg.sender === 'ori' ? (
                      <OriChatBubble
                        key={`ctx-${i}`}
                        message={msg.text}
                        animate={false}
                        showAvatar={i === 0}
                      />
                    ) : (
                      <UserChatBubble key={`ctx-${i}`} text={msg.text} type="choice" />
                    )
                  )}
                </div>
                <div className="flex items-center gap-3 py-0.5">
                  <div className="flex-1 h-px" style={{ background: 'var(--wiz-border)' }} />
                  <span className="text-xs" style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}>continuando…</span>
                  <div className="flex-1 h-px" style={{ background: 'var(--wiz-border)' }} />
                </div>
              </>
            )
          })()}

          {messages.map((msg, i) =>
            msg.sender === 'ori' ? (
              <OriChatBubble
                key={i}
                message={msg.text}
                animate={false}
                showAvatar={i === 0 || messages[i - 1]?.sender !== 'ori'}
              />
            ) : (
              <UserChatBubble key={i} text={msg.text} />
            )
          )}

          {isTyping && <OriTypingIndicator />}

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex gap-3 items-end max-w-[90%]"
              >
                <div className="w-8 flex-shrink-0" />
                <div
                  className="rounded-2xl rounded-tl-none px-4 py-2.5 text-sm"
                  style={{
                    backgroundColor: 'rgba(209, 138, 158, 0.12)',
                    border: '1px solid var(--wiz-rose)',
                    color: 'var(--wiz-rose-dark)',
                  }}
                >
                  {error}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Área de input */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--wiz-border)' }}>
          {renderCurrentInput()}

          <AnimatePresence>
            {savedProfileMsg && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs mt-2"
                style={{ color: 'var(--wiz-rose)' }}
              >
                Perfil atualizado ✓
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </WizardShell>
  )
}
