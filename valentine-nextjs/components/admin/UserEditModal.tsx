'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export interface EditableUser {
  id: string
  full_name: string | null
  telefone: string | null
  role: 'user' | 'admin'
}

interface Props {
  user: EditableUser | null
  onClose: () => void
  onSaved: () => void
}

const inputClass =
  'w-full bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all'

export default function UserEditModal({ user, onClose, onSaved }: Props) {
  const [fullName, setFullName] = useState('')
  const [telefone, setTelefone] = useState('')
  const [role, setRole] = useState<'user' | 'admin'>('user')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setFullName(user.full_name ?? '')
      setTelefone(user.telefone ?? '')
      setRole(user.role)
      setError(null)
    }
  }, [user])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim() || null,
          telefone: telefone.trim() || null,
          role,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao salvar')
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {user && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
          onClick={onClose}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="bg-[var(--color-surface)] border border-[var(--glass-border)] rounded-2xl p-6 max-w-sm w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={submit}
          >
            <h2 id="edit-user-title" className="text-lg font-bold text-[var(--color-text)] mb-4">
              Editar usuário
            </h2>

            <div className="flex flex-col gap-4">
              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)] mb-1 block">Nome completo</span>
                <input className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={200} />
              </label>

              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)] mb-1 block">Telefone</span>
                <input className={inputClass} value={telefone} onChange={(e) => setTelefone(e.target.value)} maxLength={40} />
              </label>

              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)] mb-1 block">Role</span>
                <select className={inputClass} value={role} onChange={(e) => setRole(e.target.value as 'user' | 'admin')}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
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
                Salvar
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
