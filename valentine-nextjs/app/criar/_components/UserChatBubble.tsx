'use client'

import { motion } from 'framer-motion'
import { Pencil } from 'lucide-react'

interface Props {
  text: string
  type?: 'text' | 'choice'
  reducedMotion?: boolean
  onEdit?: () => void   // #1 — toque na bolha reabre a pergunta para editar
}

export default function UserChatBubble({ text, type = 'text', reducedMotion, onEdit }: Props) {
  const bubble = (
    <div
      className="max-w-[85%] rounded-2xl rounded-tr-none px-4 py-3 shadow-md"
      style={{
        backgroundColor: 'var(--wiz-rose)',
        color: '#FFFFFF',
        boxShadow: '0 4px 16px rgba(209, 138, 158, 0.25)',
      }}
    >
      <p className="text-sm leading-relaxed font-medium flex items-center gap-1.5">
        {type === 'choice' && <span className="opacity-70" aria-hidden>✓</span>}
        <span>{text}</span>
        {onEdit && <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-70 transition-opacity" aria-hidden />}
      </p>
    </div>
  )

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex justify-end"
    >
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          className="group flex justify-end max-w-full"
          aria-label={`Editar resposta: ${text}`}
        >
          {bubble}
        </button>
      ) : (
        bubble
      )}
    </motion.div>
  )
}
