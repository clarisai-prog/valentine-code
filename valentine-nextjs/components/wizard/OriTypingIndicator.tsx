'use client'

import { motion } from 'framer-motion'

export default function OriTypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex gap-3 items-end max-w-[85%]"
    >
      {/* Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: 'var(--wiz-ori-bg)' }}
      >
        <span className="text-sm">✨</span>
      </div>

      {/* Bubble */}
      <div
        className="rounded-2xl rounded-tl-none px-4 py-3 shadow-sm"
        style={{
          backgroundColor: 'var(--wiz-card)',
          border: '1px solid var(--wiz-border)',
        }}
      >
        <div className="flex gap-1.5 items-center">
          <span
            className="w-2 h-2 rounded-full animate-bounce"
            style={{
              backgroundColor: 'var(--wiz-rose)',
              animationDelay: '0ms',
              animationDuration: '1.4s',
            }}
          />
          <span
            className="w-2 h-2 rounded-full animate-bounce"
            style={{
              backgroundColor: 'var(--wiz-rose)',
              animationDelay: '200ms',
              animationDuration: '1.4s',
            }}
          />
          <span
            className="w-2 h-2 rounded-full animate-bounce"
            style={{
              backgroundColor: 'var(--wiz-rose)',
              animationDelay: '400ms',
              animationDuration: '1.4s',
            }}
          />
        </div>
      </div>
    </motion.div>
  )
}
