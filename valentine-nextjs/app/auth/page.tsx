'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { safeNextPath } from '@/lib/safeRedirect'

function AuthForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, register } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const next = safeNextPath(searchParams.get('next'), '/dashboard')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const fn = mode === 'login' ? login : register
    const result = await fn(email, password)
    setLoading(false)
    if (result.success) {
      router.push(next)
    } else {
      setError(result.error ?? 'Erro desconhecido')
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="glass rounded-2xl p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3" aria-hidden>💌</div>
          <h1 className="text-2xl font-bold text-white">
            {mode === 'login' ? 'Entrar' : 'Criar conta'}
          </h1>
          <p className="text-white/40 text-sm mt-1">Para salvar e gerenciar suas experiências</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1">
            <span className="sr-only">E-mail</span>
            <input
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              placeholder="Seu e-mail"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="sr-only">Senha</span>
            <input
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Senha (mín. 8 caracteres)"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-2"
            >
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition"
          >
            {loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>

        <p className="text-center text-white/40 text-sm mt-6">
          {mode === 'login' ? 'Não tem conta?' : 'Já tem conta?'}{' '}
          <button
            type="button"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null) }}
            className="text-pink-300 hover:text-pink-200 transition"
          >
            {mode === 'login' ? 'Criar agora' : 'Fazer login'}
          </button>
        </p>
      </div>
    </main>
  )
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-white/40">Carregando...</p>
        </div>
      }
    >
      <AuthForm />
    </Suspense>
  )
}
