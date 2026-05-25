'use client'

import { motion } from 'framer-motion'

interface Props {
  text: string
  type?: 'text' | 'choice'
}

export default function UserChatBubble({ text, type = 'text' }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex justify-end"
    >
      <div
        className="max-w-[85%] rounded-2xl rounded-tr-none px-4 py-3 shadow-md"
        style={{
          backgroundColor: 'var(--wiz-rose)',
          color: '#FFFFFF',
          boxShadow: '0 4px 16px rgba(209, 138, 158, 0.25)',
        }}
      >
        <p className="text-sm leading-relaxed font-medium">
          {type === 'choice' && (
            <span className="opacity-70 mr-1.5">✓</span>
          )}
          {text}
        </p>
      </div>
    </motion.div>
  )
}
