'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { safeNextPath } from '@/lib/safeRedirect'

type Mode = 'login' | 'register' | 'forgot'
type Status = 'idle' | 'loading' | 'login_success' | 'register_success' | 'forgot_success'

// ─── Success overlays ───────────────────────────────────────────────────────

function LoginSuccess({ email, onRedirect }: { email: string; onRedirect: () => void }) {
  useEffect(() => {
    const id = setTimeout(onRedirect, 1800)
    return () => clearTimeout(id)
  }, [onRedirect])

  return (
    <motion.div
      key="login-success"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center text-center gap-4 py-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
        className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-3xl"
      >
        ✓
      </motion.div>
      <div>
        <p className="text-white font-bold text-xl">Bem-vindo(a) de volta!</p>
        <p className="text-white/50 text-sm mt-1">{email}</p>
      </div>
      <p className="text-white/30 text-xs animate-pulse">Redirecionando...</p>
    </motion.div>
  )
}

function ForgotSuccess({ email }: { email: string }) {
  return (
    <motion.div
      key="forgot-success"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center text-center gap-5 py-2"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
        className="text-6xl"
      >
        📬
      </motion.div>
      <div>
        <p className="text-white font-bold text-xl">E-mail enviado!</p>
        <p className="text-white/50 text-sm mt-2">
          Se <strong className="text-white/70">{email}</strong> tiver uma conta, você receberá o link de redefinição em instantes.
        </p>
        <p className="text-white/30 text-xs mt-3">Verifique também a pasta de spam.</p>
      </div>
    </motion.div>
  )
}

function RegisterSuccess({ email, onStart }: { email: string; onStart: () => void }) {
  return (
    <motion.div
      key="register-success"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center text-center gap-5 py-2"
    >
      <motion.div
        initial={{ scale: 0, rotate: -15 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
        className="text-6xl"
      >
        🎉
      </motion.div>
      <div>
        <p className="text-white font-bold text-2xl leading-tight">Conta criada!</p>
        <p className="text-white/50 text-sm mt-2">
          Pronto para criar experiências inesquecíveis
        </p>
        <p className="text-white/30 text-xs mt-1">{email}</p>
      </div>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onStart}
        className="w-full bg-pink-500 hover:bg-pink-600 text-white py-3 rounded-xl font-semibold transition mt-2"
      >
        Começar 💌
      </motion.button>
    </motion.div>
  )
}

// ─── Auth form ───────────────────────────────────────────────────────────────

function AuthForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, register } = useAuth()

  const next = safeNextPath(searchParams.get('next'), '/dashboard')

  const erro = searchParams.get('erro')
  const modoParam = searchParams.get('modo')

  const [mode, setMode] = useState<Mode>(modoParam === 'esqueci' ? 'forgot' : 'login')
  const [status, setStatus] = useState<Status>('idle')
  const [successEmail, setSuccessEmail] = useState('')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [error, setError] = useState<string | null>(erro === 'link-expirado' ? 'O link expirou ou já foi usado. Solicite um novo abaixo.' : null)
  const [infoMessage, setInfoMessage] = useState<string | null>(null)

  function switchMode(to: Mode, info?: string) {
    setMode(to)
    setError(null)
    setPassword('')
    setConfirmPassword('')
    setAcceptedPrivacy(false)
    if (info) setInfoMessage(info)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setInfoMessage(null)

    if (mode === 'register' && password !== confirmPassword) {
      setError('As senhas não coincidem')
      return
    }
    if (mode === 'register' && !acceptedPrivacy) {
      setError('Você precisa aceitar a Política de Privacidade para criar uma conta')
      return
    }

    setStatus('loading')

    if (mode === 'login') {
      const result = await login(email, password)
      if (result.success) {
        setSuccessEmail(result.email ?? email)
        setStatus('login_success')
      } else {
        setStatus('idle')
        setError(friendlyLoginError(result.error))
      }
    } else if (mode === 'register') {
      const result = await register(email, password)
      if (result.success) {
        setSuccessEmail(result.email ?? email)
        setStatus('register_success')
      } else {
        setStatus('idle')
        if (result.code === 'CONFLICT') {
          switchMode('login', 'Este email já tem uma conta — faça login abaixo.')
        } else {
          setError(friendlyRegisterError(result.error))
        }
      }
    } else {
      // forgot
      try {
        await import('@/lib/apiClient').then(({ apiFetch }) =>
          apiFetch('/api/auth/forgot-password', { method: 'POST', body: { email } })
        )
        setSuccessEmail(email)
        setStatus('forgot_success')
      } catch {
        setStatus('idle')
        setError('Não foi possível enviar o e-mail. Tente novamente.')
      }
    }
  }

  const isLoading = status === 'loading'

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="glass rounded-2xl p-8 w-full max-w-sm">

        {/* Header — esconde durante sucesso */}
        <AnimatePresence mode="wait">
          {status === 'idle' || status === 'loading' ? (
            <motion.div
              key="header"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center mb-8"
            >
              <div className="text-5xl mb-3" aria-hidden>
                {mode === 'forgot' ? '🔑' : '💌'}
              </div>
              <h1 className="text-2xl font-bold text-white">
                {mode === 'login' ? 'Entrar' : mode === 'register' ? 'Criar conta' : 'Recuperar acesso'}
              </h1>
              <p className="text-white/40 text-sm mt-1">
                {mode === 'forgot'
                  ? 'Enviaremos um link de redefinição para seu e-mail'
                  : 'Para salvar e gerenciar suas experiências'}
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Conteúdo principal */}
        <AnimatePresence mode="wait">

          {status === 'login_success' && (
            <LoginSuccess
              email={successEmail}
              onRedirect={() => router.push(next)}
            />
          )}

          {status === 'register_success' && (
            <RegisterSuccess
              email={successEmail}
              onStart={() => router.push(next)}
            />
          )}

          {status === 'forgot_success' && (
            <ForgotSuccess email={successEmail} />
          )}

          {(status === 'idle' || status === 'loading') && (
            <motion.form
              key={mode}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              noValidate
            >
              {/* Info message (ex: email já cadastrado → troca para login) */}
              {infoMessage && (
                <div className="bg-blue-500/15 border border-blue-400/30 rounded-xl px-4 py-2">
                  <p className="text-blue-200 text-sm">{infoMessage}</p>
                </div>
              )}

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
                  onChange={(e) => { setEmail(e.target.value); setInfoMessage(null) }}
                  maxLength={254}
                  disabled={isLoading}
                />
              </label>

              {mode !== 'forgot' && (
                <label className="flex flex-col gap-1">
                  <span className="sr-only">Senha</span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder={mode === 'login' ? 'Sua senha' : 'Senha (mín. 8 caracteres, letras e números)'}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                  />
                </label>
              )}

              {/* Esqueci a senha — só no login */}
              {mode === 'login' && (
                <div className="text-right -mt-2">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-white/40 hover:text-pink-300 text-xs transition"
                    disabled={isLoading}
                  >
                    Esqueci minha senha
                  </button>
                </div>
              )}

              {/* Confirmar senha — só no cadastro */}
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.label
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col gap-1 overflow-hidden"
                  >
                    <span className="sr-only">Confirmar senha</span>
                    <input
                      type="password"
                      required
                      maxLength={128}
                      autoComplete="new-password"
                      placeholder="Confirmar senha"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                    />
                  </motion.label>
                )}
              </AnimatePresence>

              {/* Aceite de privacidade — só no cadastro */}
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.label
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-start gap-3 cursor-pointer overflow-hidden"
                  >
                    <input
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                      disabled={isLoading}
                      className="mt-0.5 accent-pink-500 w-4 h-4 flex-shrink-0"
                    />
                    <span className="text-white/50 text-xs leading-relaxed">
                      Li e aceito a{' '}
                      <Link
                        href="/privacy"
                        target="_blank"
                        className="text-pink-300 hover:underline"
                      >
                        Política de Privacidade
                      </Link>{' '}
                      e os{' '}
                      <Link
                        href="/terms"
                        target="_blank"
                        className="text-pink-300 hover:underline"
                      >
                        Termos de Serviço
                      </Link>
                      . Autorizo o tratamento dos meus dados conforme descrito.
                    </span>
                  </motion.label>
                )}
              </AnimatePresence>

              {/* Erro */}
              {error && (
                <div role="alert" aria-live="polite" className="bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-2">
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="relative bg-pink-500 hover:bg-pink-600 disabled:opacity-60 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2"
              >
                {isLoading && (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}
                {isLoading
                  ? 'Aguarde...'
                  : mode === 'login'
                  ? 'Entrar'
                  : mode === 'register'
                  ? 'Criar conta'
                  : 'Enviar link de recuperação'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Toggle mode — só quando não está em tela de sucesso */}
        {(status === 'idle' || status === 'loading') && (
          <p className="text-center text-white/40 text-sm mt-6">
            {mode === 'forgot' ? (
              <>
                Lembrou a senha?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-pink-300 hover:text-pink-200 transition"
                  disabled={isLoading}
                >
                  Fazer login
                </button>
              </>
            ) : mode === 'login' ? (
              <>
                Não tem conta?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="text-pink-300 hover:text-pink-200 transition"
                  disabled={isLoading}
                >
                  Criar agora
                </button>
              </>
            ) : (
              <>
                Já tem conta?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-pink-300 hover:text-pink-200 transition"
                  disabled={isLoading}
                >
                  Fazer login
                </button>
              </>
            )}
          </p>
        )}
      </div>
    </main>
  )
}

// ─── Helpers de mensagem ─────────────────────────────────────────────────────

function friendlyLoginError(msg: string): string {
  const m = msg.toLowerCase()
  if (m.includes('invalid') || m.includes('credenciais') || m.includes('incorrect')) {
    return 'Email ou senha incorretos'
  }
  if (m.includes('rate') || m.includes('limit') || m.includes('muitas')) {
    return 'Muitas tentativas. Aguarde alguns minutos.'
  }
  return 'Não foi possível fazer login. Tente novamente.'
}

function friendlyRegisterError(msg: string): string {
  const m = msg.toLowerCase()
  if (m.includes('senha') || m.includes('password') || m.includes('weak')) {
    return 'Senha deve ter pelo menos 8 caracteres com letras e números'
  }
  if (m.includes('email') && m.includes('inválido')) {
    return 'Email inválido'
  }
  if (m.includes('rate') || m.includes('limit') || m.includes('muitas')) {
    return 'Muitas tentativas. Aguarde alguns minutos.'
  }
  return 'Não foi possível criar a conta. Tente novamente.'
}

// ─── Page wrapper ────────────────────────────────────────────────────────────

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
