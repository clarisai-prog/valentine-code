'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export type ToastVariant = 'success' | 'error' | 'warning' | 'info'

interface Props {
  message: string
  variant?: ToastVariant
  visible: boolean
  onClose: () => void
  durationMs?: number
}

const STYLES: Record<ToastVariant, string> = {
  success: 'bg-emerald-500/90 border-emerald-400/50',
  error:   'bg-red-500/90 border-red-400/50',
  warning: 'bg-amber-500/90 border-amber-400/50',
  info:    'bg-blue-500/90 border-blue-400/50',
}

const ICONS: Record<ToastVariant, string> = {
  success: '✓',
  error:   '✕',
  warning: '⚠',
  info:    'ℹ',
}

export default function Toast({
  message,
  variant = 'success',
  visible,
  onClose,
  durationMs = 2500,
}: Props) {
  useEffect(() => {
    if (!visible) return
    const id = setTimeout(onClose, durationMs)
    return () => clearTimeout(id)
  }, [visible, durationMs, onClose])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-5 py-3 rounded-2xl border backdrop-blur-md shadow-xl text-white text-sm font-medium ${STYLES[variant]}`}
        >
          <span className="text-base font-bold leading-none">{ICONS[variant]}</span>
          <span>{message}</span>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="ml-2 opacity-60 hover:opacity-100 transition text-lg leading-none"
          >
            ×
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
