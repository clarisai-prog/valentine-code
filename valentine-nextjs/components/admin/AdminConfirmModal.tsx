'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  variant: 'danger' | 'warning' | 'info'
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
  error?: string | null
}

export default function AdminConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  variant,
  onConfirm,
  onCancel,
  loading = false,
  error = null,
}: Props) {
  const confirmRef = useRef<HTMLButtonElement>(null)

  const previousFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (open) {
      previousFocus.current = document.activeElement as HTMLElement
      confirmRef.current?.focus()

      const modal = confirmRef.current?.closest('[role="dialog"]') as HTMLElement | null
      if (!modal) return

      const focusable = () =>
        Array.from(
          modal.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href]:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )

      const handleKey = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return
        const els = focusable()
        if (els.length === 0) return
        const first = els[0]
        const last = els[els.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }

      document.addEventListener('keydown', handleKey)
      return () => {
        document.removeEventListener('keydown', handleKey)
        previousFocus.current?.focus()
      }
    }
  }, [open])

  const variantStyles = {
    danger:
      'bg-[rgba(201,74,74,0.15)] text-[#C94A4A] border-[rgba(201,74,74,0.30)] hover:bg-[rgba(201,74,74,0.25)]',
    warning:
      'bg-[rgba(212,160,74,0.15)] text-[#B8860B] border-[rgba(212,160,74,0.30)] hover:bg-[rgba(212,160,74,0.25)]',
    info:
      'bg-[rgba(122,107,168,0.15)] text-[#7A6BA8] border-[rgba(122,107,168,0.30)] hover:bg-[rgba(122,107,168,0.25)]',
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          onClick={onCancel}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="bg-[var(--color-surface)] border border-[var(--glass-border)] rounded-2xl p-6 max-w-sm w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="confirm-title" className="text-lg font-bold text-[var(--color-text)] mb-2">
              {title}
            </h2>
            <p className="text-[var(--color-text-variant)] text-sm mb-6">{description}</p>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl px-4 py-2 text-sm bg-[rgba(201,74,74,0.10)] border border-[rgba(201,74,74,0.20)] text-[#C94A4A]"
              >
                {error}
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <button
                onClick={onCancel}
                disabled={loading}
                className="px-4 py-2 text-sm bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-lg text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-mid)] transition-colors disabled:opacity-40"
              >
                {cancelLabel}
              </button>
              <button
                ref={confirmRef}
                onClick={onConfirm}
                disabled={loading}
                className={`px-4 py-2 text-sm border rounded-lg transition-colors disabled:opacity-40 inline-flex items-center gap-2 ${variantStyles[variant]}`}
              >
                {loading && (
                  <span className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                )}
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
