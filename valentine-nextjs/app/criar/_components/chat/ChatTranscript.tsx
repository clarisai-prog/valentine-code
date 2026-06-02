'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import OriChatBubble from '@/app/criar/_components/OriChatBubble'
import UserChatBubble from '@/app/criar/_components/UserChatBubble'
import OriTypingIndicator from '@/app/criar/_components/OriTypingIndicator'
import type { ChatMessage } from '@/hooks/useConversationFlow'

interface Props {
  messages: ChatMessage[]
  isTyping?: boolean
  error?: string | null
  reducedMotion?: boolean
  onEditStep?: (stepId: string) => void
  // Bloco esmaecido de continuidade ("continuando…") — usado pela História para
  // recapitular as últimas falas do Momento.
  contextTail?: { sender: 'ori' | 'user'; text: string }[]
  // scroll=true: ocupa o espaço do pai (flex-1) com rolagem própria — o STEP
  // define a altura fixa do container (Momento/História).
  // scroll=false: rola junto com a página (Universo, chat curto).
  scroll?: boolean
}

export default function ChatTranscript({
  messages, isTyping, error, reducedMotion, onEditStep, contextTail,
  scroll = true,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!scroll || !ref.current) return
    ref.current.scrollTo({ top: ref.current.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [messages, isTyping, scroll, reducedMotion])

  const body = (
    <>
      {contextTail && contextTail.length > 0 && (
        <>
          <div className="space-y-3" style={{ opacity: 0.38, pointerEvents: 'none' }}>
            {contextTail.map((msg, i) =>
              msg.sender === 'ori' ? (
                <OriChatBubble key={`ctx-${i}`} message={msg.text} animate={false} showAvatar={i === 0} />
              ) : (
                <UserChatBubble key={`ctx-${i}`} text={msg.text} type="choice" reducedMotion />
              )
            )}
          </div>
          <div className="flex items-center gap-3 py-0.5">
            <div className="flex-1 h-px" style={{ background: 'var(--wiz-border)' }} />
            <span className="text-xs" style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}>continuando…</span>
            <div className="flex-1 h-px" style={{ background: 'var(--wiz-border)' }} />
          </div>
        </>
      )}

      {messages.map((msg, i) =>
        msg.sender === 'ori' ? (
          <OriChatBubble
            key={i}
            message={msg.text}
            animate={false}
            showAvatar={i === 0 || messages[i - 1]?.sender !== 'ori'}
          />
        ) : (
          <UserChatBubble
            key={i}
            text={msg.text}
            type="choice"
            reducedMotion={reducedMotion}
            onEdit={onEditStep && msg.stepId ? () => onEditStep(msg.stepId!) : undefined}
          />
        )
      )}

      {isTyping && <OriTypingIndicator />}

      <AnimatePresence>
        {error && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-3 items-end max-w-[90%]"
            role="alert"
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
    </>
  )

  if (!scroll) {
    return <div className="space-y-3 pb-2" role="log" aria-live="polite" aria-relevant="additions">{body}</div>
  }

  return (
    <div
      ref={ref}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4"
      style={{ scrollBehavior: reducedMotion ? 'auto' : 'smooth' }}
    >
      {body}
    </div>
  )
}
