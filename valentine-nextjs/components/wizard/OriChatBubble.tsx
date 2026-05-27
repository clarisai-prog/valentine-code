'use client'

import { motion } from 'framer-motion'
import TypewriterText from '@/components/shared/TypewriterText'

interface Props {
  message: string
  showAvatar?: boolean
  animate?: boolean
  onComplete?: () => void
}

export default function OriChatBubble({
  message,
  showAvatar = true,
  animate = true,
  onComplete,
}: Props) {
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 16, scale: 0.96 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex gap-3 items-end max-w-[90%]"
    >
      {showAvatar && (
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm"
          style={{ backgroundColor: 'var(--wiz-ori-bg)' }}
        >
          <span className="text-sm">✨</span>
        </div>
      )}
      {!showAvatar && <div className="w-8 flex-shrink-0" />}

      <div
        className="rounded-2xl rounded-tl-none px-4 py-3 shadow-sm"
        style={{
          backgroundColor: 'var(--wiz-card)',
          border: '1px solid var(--wiz-border)',
          color: 'var(--wiz-text)',
        }}
      >
        <TypewriterText
          text={message}
          speed={30}
          skip={!animate}
          onComplete={onComplete}
          className="text-sm leading-relaxed whitespace-pre-line"
        />
      </div>
    </motion.div>
  )
}
