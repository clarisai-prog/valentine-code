'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Diamond, HeartCrack, Handshake, Gift, Pencil, CalendarHeart, Calendar, Cake, Heart, Plane, MapPin, Sparkles } from 'lucide-react'
import WizardShell from '@/app/criar/_components/WizardShell'
import OriChatBubble from '@/app/criar/_components/OriChatBubble'
import UserChatBubble from '@/app/criar/_components/UserChatBubble'
import OriTypingIndicator from '@/app/criar/_components/OriTypingIndicator'
import { TOTAL_STEPS, type WizardData, type MomentoTipo, type MomentoSubtipoPedido, type MomentoSubtipoData } from '@/app/criar/_hooks/useWizard'
import type { ChatEstado } from '@/lib/presente/wizardtypes'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const OPCOES_PRINCIPAIS: { id: MomentoTipo; icon: React.ReactNode; label: string; desc: string }[] = [
  { id: 'pedido_especial', icon: <Heart className="w-5 h-5" />, label: 'Pedido especial', desc: 'Namoro, casamento, desculpas, reconciliação...' },
  { id: 'comemorar_data', icon: <CalendarHeart className="w-5 h-5" />, label: 'Comemorar uma data', desc: 'Aniversário, mêsversário, Dia dos Namorados...' },
  { id: 'outro', icon: <Sparkles className="w-5 h-5" />, label: 'Outro momento', desc: 'Conta rapidamente o que torna isso especial' },
]

const SUB_PEDIDO: { id: MomentoSubtipoPedido; icon: React.ReactNode; label: string }[] = [
  { id: 'namoro', icon: <Mail className="w-4 h-4" />, label: 'Pedido de namoro' },
  { id: 'casamento', icon: <Diamond className="w-4 h-4" />, label: 'Proposta de casamento' },
  { id: 'desculpas', icon: <HeartCrack className="w-4 h-4" />, label: 'Pedido de desculpas' },
  { id: 'reconciliacao', icon: <Handshake className="w-4 h-4" />, label: 'Reconciliação' },
  { id: 'surpresa', icon: <Gift className="w-4 h-4" />, label: 'Surpresa especial' },
  { id: 'outro', icon: <Pencil className="w-4 h-4" />, label: 'Outro' },
]

const SUB_DATA: { id: MomentoSubtipoData; icon: React.ReactNode; label: string }[] = [
  { id: 'aniversario_namoro', icon: <CalendarHeart className="w-4 h-4" />, label: 'Aniversário de namoro' },
  { id: 'mesversario', icon: <Calendar className="w-4 h-4" />, label: 'Mêsversário' },
  { id: 'aniversario_pessoa', icon: <Cake className="w-4 h-4" />, label: 'Aniversário dela(dele)' },
  { id: 'dia_namorados', icon: <Heart className="w-4 h-4" />, label: 'Dia dos Namorados' },
  { id: 'primeira_viagem', icon: <Plane className="w-4 h-4" />, label: 'Primeira viagem juntos' },
  { id: 'data_especial', icon: <MapPin className="w-4 h-4" />, label: 'Data especial do casal' },
  { id: 'outro', icon: <Pencil className="w-4 h-4" />, label: 'Outra data' },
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

interface ChatMessage {
  sender: 'ori' | 'user'
  text: string
}

const TYPING_DELAY = 500

export default function StepMomento({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const chatRef = useRef<HTMLDivElement>(null)
  const [textInput, setTextInput] = useState(data.momento_outro_texto || '')

  // Restaura estado da conversação do WizardData (persiste ao voltar)
  const saved = data.chat_estado?.momento
  const [messages, setMessages] = useState<ChatMessage[]>(saved?.messages ?? [])
  const [isTyping, setIsTyping] = useState((saved?.messages?.length ?? 0) === 0)
  const [error, setError] = useState<string | null>(null)
  const [reactedTo, setReactedTo] = useState<string>(saved?.reactedTo ?? '')
  const [encerrado, setEncerrado] = useState<boolean>(saved?.encerrado ?? false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)


  const tipo = data.momento_tipo
  const subtipo = data.momento_subtipo

  const subOpcoes = tipo === 'pedido_especial' ? SUB_PEDIDO
    : tipo === 'comemorar_data' ? SUB_DATA
    : []

  const valid = tipo !== '' && (tipo === 'outro' ? data.momento_outro_texto.trim().length > 0 : subtipo !== '')
  const isComplete = valid

  // Persiste estado da conversação no WizardData
  function persistChat(nextMessages: ChatMessage[], nextReactedTo?: string, nextEncerrado?: boolean) {
    const payload: ChatEstado = {
      messages: nextMessages,
      currentStepIndex: 0, // StepMomento não usa stepIndex
      isComplete: nextEncerrado ?? encerrado,
      reactedTo: nextReactedTo ?? reactedTo,
      encerrado: nextEncerrado ?? encerrado,
    }
    update({ chat_estado: { ...data.chat_estado, momento: payload } })
  }

  // Mensagem introdutória da Ori (só se ainda não persistida)
  useEffect(() => {
    if (saved?.messages && saved.messages.length > 0) return
    timerRef.current = setTimeout(() => {
      const intro = [{ sender: 'ori' as const, text: oriReacaoMomento('') }]
      setMessages(intro)
      setIsTyping(false)
      persistChat(intro)
    }, TYPING_DELAY)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Reação da Ori quando tipo é selecionado
  useEffect(() => {
    if (!tipo || reactedTo === tipo) return
    setReactedTo(tipo)

    setIsTyping(true)
    timerRef.current = setTimeout(() => {
      setMessages((prev) => {
        const next = [...prev, { sender: 'ori' as const, text: oriReacaoMomento(tipo) }]
        persistChat(next, tipo)
        return next
      })
      setIsTyping(false)
    }, TYPING_DELAY)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- efeito de digitação roda ao trocar `tipo`; persistChat/reactedTo são estáveis
  }, [tipo])

  // Encerramento + avanço automático quando completo
  useEffect(() => {
    if (!isComplete || encerrado) return
    setEncerrado(true)

    setIsTyping(true)
    timerRef.current = setTimeout(() => {
      setMessages((prev) => {
        const next = [...prev, { sender: 'ori' as const, text: 'Perfeita escolha! Vamos em frente 💜' }]
        persistChat(next, undefined, true)
        return next
      })
      setIsTyping(false)
      timerRef.current = setTimeout(() => onNext(), 1200)
    }, TYPING_DELAY)

    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- encerra uma vez quando isComplete; demais deps redisparariam o encerramento
  }, [isComplete])

  // Scroll automático
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isTyping])

  function addUserMessage(text: string) {
    setMessages((prev) => {
      const next = [...prev, { sender: 'user' as const, text }]
      persistChat(next)
      return next
    })
    setError(null)
  }

  function selecionarTipo(t: MomentoTipo) {
    const novoTipo = tipo === t ? '' : t
    update({
      momento_tipo: novoTipo,
      momento_subtipo: '',
      momento_outro_texto: '',
    })
    setTextInput('')

    if (novoTipo) {
      const label = OPCOES_PRINCIPAIS.find((o) => o.id === novoTipo)?.label || novoTipo
      addUserMessage(label)
    } else {
      // Resetar conversação se desselecionar
      setMessages([])
      setReactedTo('')
      setEncerrado(false)
      setIsTyping(true)
      persistChat([], '', false)
    }
  }

  function selecionarSub(s: string) {
    const novoSub = subtipo === s ? '' : s
    update({ momento_subtipo: novoSub })
    if (novoSub) {
      const label = subOpcoes.find((o) => o.id === s)?.label || s
      addUserMessage(label)
    }
  }

  function submitOutroTexto() {
    if (textInput.trim().length === 0) {
      setError('Descreva o momento para continuarmos.')
      return
    }
    addUserMessage(textInput)
  }

  // Determina qual input mostrar baseado no estado dos dados
  function renderCurrentInput() {
    if (isComplete) return null

    // Sem tipo selecionado → cards principais
    if (!tipo) {
      return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="mt-2 space-y-3">
          {OPCOES_PRINCIPAIS.map(({ id, icon, label, desc }) => {
            return (
              <button
                key={id}
                onClick={() => selecionarTipo(id)}
                className="w-full text-left rounded-xl px-5 py-4 border transition-all hover:opacity-80"
                style={{
                  background: 'var(--wiz-input-bg)',
                  borderColor: 'var(--wiz-border)',
                }}
              >
                <div className="flex items-center gap-3">
                  <span style={{ color: 'var(--wiz-rose)' }}>{icon}</span>
                  <div className="flex-1">
                    <div className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>{label}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{desc}</div>
                  </div>
                  <div
                    className="w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: 'var(--wiz-border)' }}
                  />
                </div>
              </button>
            )
          })}
        </motion.div>
      )
    }

    // Tipo = outro → input de texto
    if (tipo === 'outro') {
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
                submitOutroTexto()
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
            onClick={submitOutroTexto}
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
    }

    // Tipo com subopções → grid de subtipos
    if (subOpcoes.length > 0) {
      return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="mt-2 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {subOpcoes.map(({ id, icon, label }) => {
              const ativo = subtipo === id
              return (
                <button
                  key={id}
                  onClick={() => selecionarSub(id)}
                  className="flex items-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium border text-left transition-all hover:opacity-80"
                  style={{
                    background: ativo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                    borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                    fontWeight: ativo ? 600 : 400,
                  }}
                >
                  <span style={{ color: ativo ? 'var(--wiz-rose)' : 'var(--wiz-muted)' }}>{icon}</span>
                  {label}
                </button>
              )
            })}
          </div>
        </motion.div>
      )
    }

    return null
  }

  return (
    <WizardShell
      step={1}
      totalSteps={TOTAL_STEPS}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      saving={saving}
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
