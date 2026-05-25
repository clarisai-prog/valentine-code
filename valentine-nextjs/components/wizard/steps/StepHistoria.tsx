'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/components/wizard/WizardShell'
import OriChatBubble from '@/components/wizard/OriChatBubble'
import UserChatBubble from '@/components/wizard/UserChatBubble'
import OriTypingIndicator from '@/components/wizard/OriTypingIndicator'
import { useAstrologia } from '@/hooks/useAstrologia'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { useProfile } from '@/hooks/useProfile'
import { useConversationFlow } from '@/hooks/useConversationFlow'
import { TOTAL_STEPS, type WizardData } from '@/hooks/useWizard'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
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

export default function StepHistoria({ data, update, onNext, onBack, saving }: Props) {
  const profile = useProfile()
  const chatRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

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
        id: 'datas',
        oriMessage: 'Quando tudo começou? Me conta as datas importantes de vocês.',
        validate: (v: string) => v.trim().length > 0,
        errorMessage: 'Preciso saber quando vocês se conheceram para contar essa história direito 💜',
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
        oriMessage: 'E pra quando quer que fique pronto?',
      },
      {
        id: 'encerramento',
        oriMessage: `Perfeito${data.nome_destinatario ? ', ' + data.nome_destinatario : ''}! Sua história tá linda 💜`,
      },
    ]
    return steps
  }, [oriBase, data.nome_destinatario])

  const {
    messages,
    currentStepIndex,
    isTyping,
    isComplete,
    error,
    submitAnswer,
    goToNext,
  } = useConversationFlow(conversationSteps)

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
        setTimeout(() => setSavedProfileMsg(false), 3000)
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
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-2"
          >
            <button
              onClick={() => {
                setTextInput('')
                goToNext()
              }}
              className="rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--wiz-rose)',
                boxShadow: '0 4px 16px rgba(209, 138, 158, 0.35)',
              }}
            >
              Vamos lá →
            </button>
          </motion.div>
        )

      case 'nome_destinatario':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-2 max-w-md"
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Nome da pessoa especial"
              maxLength={100}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (submitAnswer(textInput)) {
                    update({ nome_destinatario: textInput })
                    setTextInput('')
                  }
                }
              }}
              className={inputClass}
              style={fieldStyle}
            />
            <button
              onClick={() => {
                if (submitAnswer(textInput)) {
                  update({ nome_destinatario: textInput })
                  setTextInput('')
                }
              }}
              disabled={textInput.trim().length < 2}
              className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: textInput.trim().length >= 2 ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                boxShadow: textInput.trim().length >= 2 ? '0 4px 16px rgba(209, 138, 158, 0.35)' : 'none',
              }}
            >
              Enviar
            </button>
          </motion.div>
        )

      case 'apelido_destinatario':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-2 max-w-md"
          >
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
            <div className="flex gap-2">
              <button
                onClick={() => {
                  update({ apelido_destinatario: textInput })
                  submitAnswer(textInput || '(sem apelido)')
                  setTextInput('')
                }}
                className="flex-1 rounded-xl py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--wiz-rose)',
                  boxShadow: '0 4px 16px rgba(209, 138, 158, 0.35)',
                }}
              >
                Enviar
              </button>
              <button
                onClick={() => {
                  update({ apelido_destinatario: '' })
                  submitAnswer('Pular')
                  setTextInput('')
                }}
                className="px-4 rounded-xl py-3 text-sm font-medium border transition-all hover:opacity-70"
                style={{
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-muted)',
                  backgroundColor: 'transparent',
                }}
              >
                Pular
              </button>
            </div>
          </motion.div>
        )

      case 'datas':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-3 max-w-md"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>
                Data em que tudo começou <span style={{ color: 'var(--wiz-rose)' }}>*</span>
              </label>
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
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Seu aniversário (opcional)</label>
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
                <div
                  className="mt-1 flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
                  style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
                >
                  {signoCri.emoji} {signoCri.nome}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Aniversário dele/dela (opcional)</label>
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
                <div
                  className="mt-1 flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
                  style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
                >
                  {signoDest.emoji} {signoDest.nome}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                if (!data.marco_zero_data) {
                  setMarcoTouched(true)
                  return
                }
                submitAnswer(data.marco_zero_data)
              }}
              disabled={!data.marco_zero_data}
              className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: data.marco_zero_data ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                boxShadow: data.marco_zero_data ? '0 4px 16px rgba(209, 138, 158, 0.35)' : 'none',
              }}
            >
              Pronto
            </button>
          </motion.div>
        )

      case 'cidade':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-2 max-w-md"
          >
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
              className={inputClass}
              style={fieldStyle}
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  update({ cidade_encontro: textInput })
                  submitAnswer(textInput || '(sem cidade)')
                  setTextInput('')
                }}
                className="flex-1 rounded-xl py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--wiz-rose)',
                  boxShadow: '0 4px 16px rgba(209, 138, 158, 0.35)',
                }}
              >
                Enviar
              </button>
              <button
                onClick={() => {
                  update({ cidade_encontro: '' })
                  submitAnswer('Pular')
                  setTextInput('')
                }}
                className="px-4 rounded-xl py-3 text-sm font-medium border transition-all hover:opacity-70"
                style={{
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-muted)',
                  backgroundColor: 'transparent',
                }}
              >
                Pular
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
            className="mt-2 space-y-2 max-w-md"
          >
            <textarea
              ref={textareaRef}
              rows={3}
              placeholder="Conta a história do início..."
              maxLength={300}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className={inputClass + ' resize-none'}
              style={fieldStyle}
            />
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{textInput.length}/300</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  update({ como_conheceram: textInput })
                  submitAnswer(textInput || '(sem história)')
                  setTextInput('')
                }}
                className="flex-1 rounded-xl py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--wiz-rose)',
                  boxShadow: '0 4px 16px rgba(209, 138, 158, 0.35)',
                }}
              >
                Enviar
              </button>
              <button
                onClick={() => {
                  update({ como_conheceram: '' })
                  submitAnswer('Pular')
                  setTextInput('')
                }}
                className="px-4 rounded-xl py-3 text-sm font-medium border transition-all hover:opacity-70"
                style={{
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-muted)',
                  backgroundColor: 'transparent',
                }}
              >
                Pular
              </button>
            </div>
          </motion.div>
        )

      case 'data_entrega':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-2 space-y-3 max-w-md"
          >
            <input
              type="date"
              className={inputClass}
              style={{ ...fieldStyle, colorScheme: 'light' }}
              value={data.data_entrega}
              onChange={(e) => update({ data_entrega: e.target.value })}
            />
            {countdown && (
              <p className="text-xs font-medium" style={{ color: 'var(--wiz-rose)' }}>
                {countdown.text}
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  submitAnswer(data.data_entrega || '(sem data)')
                }}
                className="flex-1 rounded-xl py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--wiz-rose)',
                  boxShadow: '0 4px 16px rgba(209, 138, 158, 0.35)',
                }}
              >
                Pronto
              </button>
              <button
                onClick={() => {
                  update({ data_entrega: '' })
                  submitAnswer('Pular')
                }}
                className="px-4 rounded-xl py-3 text-sm font-medium border transition-all hover:opacity-70"
                style={{
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-muted)',
                  backgroundColor: 'transparent',
                }}
              >
                Pular
              </button>
            </div>
          </motion.div>
        )

      case 'encerramento':
        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-2"
          >
            <button
              onClick={handleNext}
              className="rounded-xl px-8 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--wiz-rose)',
                boxShadow: '0 4px 16px rgba(209, 138, 158, 0.35)',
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
      step={2}
      totalSteps={TOTAL_STEPS}
      onNext={handleNext}
      onBack={onBack}
      nextDisabled={!isComplete || !valid}
      saving={saving}
      nextLabel="Continuar →"
    >
      <div className="flex flex-col h-[calc(100vh-280px)] min-h-[400px]">
        {/* Área de mensagens */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4"
          style={{ scrollBehavior: 'smooth' }}
        >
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
