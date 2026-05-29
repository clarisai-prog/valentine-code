'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export interface EmailTarget {
  id: string
  email: string
}

interface Props {
  target: EmailTarget | null
  onClose: () => void
  onSent: () => void
}

const inputClass =
  'w-full bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all'

export default function UserEmailModal({ target, onClose, onSent }: Props) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (target) {
      setSubject('')
      setMessage('')
      setError(null)
    }
  }, [target])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!target) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/users/${target.id}/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: subject.trim(), message: message.trim() }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao enviar')
      onSent()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {target && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="email-user-title"
          onClick={onClose}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="bg-[var(--color-surface)] border border-[var(--glass-border)] rounded-2xl p-6 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={submit}
          >
            <h2 id="email-user-title" className="text-lg font-bold text-[var(--color-text)] mb-1">
              Enviar e-mail
            </h2>
            <p className="text-[var(--color-text-muted)] text-xs mb-4 truncate">para {target.email}</p>

            <div className="flex flex-col gap-4">
              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)] mb-1 block">Assunto</span>
                <input
                  className={inputClass}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={200}
                  required
                />
              </label>

              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)] mb-1 block">Mensagem</span>
                <textarea
                  className={`${inputClass} min-h-[140px] resize-y`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={5000}
                  required
                />
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl px-4 py-2 text-sm bg-[rgba(201,74,74,0.10)] border border-[rgba(201,74,74,0.20)] text-[#C94A4A]"
              >
                {error}
              </div>
            )}

            <div className="flex gap-3 justify-end mt-6">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sm bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-lg text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-mid)] transition-colors disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-sm border rounded-lg transition-colors disabled:opacity-40 inline-flex items-center gap-2 bg-[rgba(122,107,168,0.15)] text-[#7A6BA8] border-[rgba(122,107,168,0.30)] hover:bg-[rgba(122,107,168,0.25)]"
              >
                {loading && (
                  <span className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                )}
                Enviar
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
