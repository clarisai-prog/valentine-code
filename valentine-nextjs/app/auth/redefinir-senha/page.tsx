'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

type Status = 'idle' | 'loading' | 'success' | 'expired'

export default function RedefinirSenhaPage() {
  const router = useRouter()
  const [status, setStatus] = useState<Status>('idle')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((d) => { if (!d.authenticated) setStatus('expired') })
      .catch(() => setStatus('expired'))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('As senhas não coincidem')
      return
    }

    setStatus('loading')
    try {
      await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: { password },
      })
      setStatus('success')
      setTimeout(() => router.replace('/dashboard'), 2000)
    } catch (err) {
      const e = err as ApiClientError
      setStatus('idle')
      if (e.status === 401) {
        setStatus('expired')
      } else {
        setError(e.message ?? 'Não foi possível redefinir a senha')
      }
    }
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--wiz-bg, #fdf6f0)' }}
    >
      <div
        className="rounded-2xl p-8 w-full max-w-sm border shadow-sm"
        style={{
          background: 'var(--wiz-card, #fff)',
          borderColor: 'var(--wiz-border, #f0e4d8)',
          color: 'var(--wiz-text, #3d2b1f)',
        }}
      >
        <AnimatePresence mode="wait">

          {status === 'expired' && (
            <motion.div
              key="expired"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center text-center gap-5"
            >
              <div className="text-5xl">⏰</div>
              <div>
                <h1 className="font-bold text-xl" style={{ color: 'var(--wiz-text, #3d2b1f)' }}>
                  Link expirado
                </h1>
                <p className="text-sm mt-2" style={{ color: 'var(--wiz-muted, #9b8070)' }}>
                  Este link de redefinição já foi usado ou expirou.
                </p>
              </div>
              <button
                onClick={() => router.push('/auth?modo=esqueci')}
                className="w-full py-3 rounded-xl font-semibold transition"
                style={{ background: 'var(--wiz-rose, #e8748a)', color: '#fff' }}
              >
                Solicitar novo link
              </button>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center text-center gap-5"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
                style={{ background: '#d1fae5', border: '1px solid #6ee7b7', color: '#065f46' }}
              >
                ✓
              </motion.div>
              <div>
                <h1 className="font-bold text-xl" style={{ color: 'var(--wiz-text, #3d2b1f)' }}>
                  Senha redefinida!
                </h1>
                <p className="text-sm mt-1 animate-pulse" style={{ color: 'var(--wiz-muted, #9b8070)' }}>
                  Redirecionando...
                </p>
              </div>
            </motion.div>
          )}

          {(status === 'idle' || status === 'loading') && (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-center mb-8">
                <div className="text-5xl mb-3">🔑</div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--wiz-text, #3d2b1f)' }}>
                  Nova senha
                </h1>
                <p className="text-sm mt-1" style={{ color: 'var(--wiz-muted, #9b8070)' }}>
                  Escolha uma senha segura
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                <input
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  placeholder="Nova senha (mín. 8 caracteres, letras e números)"
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition"
                  style={{
                    background: 'var(--wiz-bg, #fdf6f0)',
                    border: '1.5px solid var(--wiz-border, #f0e4d8)',
                    color: 'var(--wiz-text, #3d2b1f)',
                  }}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null) }}
                  disabled={status === 'loading'}
                />
                <input
                  type="password"
                  required
                  maxLength={128}
                  autoComplete="new-password"
                  placeholder="Confirmar nova senha"
                  className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition"
                  style={{
                    background: 'var(--wiz-bg, #fdf6f0)',
                    border: '1.5px solid var(--wiz-border, #f0e4d8)',
                    color: 'var(--wiz-text, #3d2b1f)',
                  }}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setError(null) }}
                  disabled={status === 'loading'}
                />

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl px-4 py-2"
                    style={{ background: '#fee2e2', border: '1px solid #fca5a5' }}
                  >
                    <p className="text-sm" style={{ color: '#b91c1c' }}>{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading' || !password || !confirmPassword}
                  className="relative py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 disabled:opacity-60"
                  style={{ background: 'var(--wiz-rose, #e8748a)', color: '#fff' }}
                >
                  {status === 'loading' && (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  )}
                  {status === 'loading' ? 'Salvando...' : 'Salvar nova senha'}
                </button>
              </form>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </main>
  )
}
