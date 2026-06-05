'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { safeNextPath } from '@/lib/safeRedirect'
import TildaIcon from '@/components/ui/TildaIcon'
import { Check, Mail, KeyRound, Sparkles, ArrowRight } from 'lucide-react'
import { Turnstile } from '@marsidev/react-turnstile'
import BirthdayPicker from '@/app/criar/_components/fields/BirthdayPicker'
type Mode = 'login' | 'register' | 'forgot'
type Status = 'idle' | 'loading' | 'login_success' | 'register_success' | 'forgot_success'

// ─── CSS vars shorthand ───────────────────────────────────────────────────────

const inputStyle = {
  backgroundColor: 'var(--wiz-input-bg)',
  borderColor: 'var(--wiz-border)',
  color: 'var(--wiz-text)',
}

// ─── Success overlays ────────────────────────────────────────────────────────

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
        className="w-16 h-16 rounded-full flex items-center justify-center"
        style={{ backgroundColor: 'var(--wiz-rose-light)', border: '2px solid var(--wiz-rose)' }}
      >
        <Check size={28} strokeWidth={2.5} style={{ color: 'var(--wiz-rose)' }} />
      </motion.div>
      <div>
        <p className="font-bold text-xl" style={{ color: 'var(--wiz-text)' }}>Bem-vindo(a) de volta!</p>
        <p className="text-sm mt-1" style={{ color: 'var(--wiz-muted)' }}>{email}</p>
      </div>
      <p className="text-xs animate-pulse" style={{ color: 'var(--wiz-muted)' }}>Redirecionando...</p>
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
        className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
        style={{ backgroundColor: 'var(--wiz-rose-light)', border: '2px solid var(--wiz-rose)' }}
      >
        <Mail size={28} strokeWidth={1.5} style={{ color: 'var(--wiz-rose)' }} />
      </motion.div>
      <div>
        <p className="font-bold text-xl" style={{ color: 'var(--wiz-text)' }}>E-mail enviado!</p>
        <p className="text-sm mt-2" style={{ color: 'var(--wiz-muted)' }}>
          Se <strong style={{ color: 'var(--wiz-text)' }}>{email}</strong> tiver uma conta, você receberá o link de redefinição em instantes.
        </p>
        <p className="text-xs mt-3" style={{ color: 'var(--wiz-muted)', opacity: 0.7 }}>
          Verifique também a pasta de spam.
        </p>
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
        className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
        style={{ backgroundColor: 'var(--wiz-rose-light)', border: '2px solid var(--wiz-rose)' }}
      >
        <Sparkles size={28} strokeWidth={1.5} style={{ color: 'var(--wiz-rose)' }} />
      </motion.div>
      <div>
        <p className="font-bold text-2xl leading-tight" style={{ color: 'var(--wiz-text)' }}>Conta criada!</p>
        <p className="text-sm mt-2" style={{ color: 'var(--wiz-muted)' }}>
          Pronto para criar experiências inesquecíveis
        </p>
        <p className="text-xs mt-1" style={{ color: 'var(--wiz-muted)', opacity: 0.7 }}>{email}</p>
      </div>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onStart}
        className="group w-full py-3 rounded-xl font-semibold text-white transition mt-2 inline-flex items-center justify-center gap-2"
        style={{ backgroundColor: 'var(--wiz-rose)' }}
      >
        Começar
        <span className="transition-transform duration-200 group-hover:translate-x-1">
          <ArrowRight size={16} />
        </span>
      </motion.button>
    </motion.div>
  )
}

function maskTelefone(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 11)
  if (!d) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

// ─── Auth form ────────────────────────────────────────────────────────────────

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
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [nascDiaMes, setNascDiaMes] = useState('') // MM-DD (aniversário do usuário)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(
    erro === 'link-expirado' ? 'O link expirou ou já foi usado. Solicite um novo abaixo.' : null
  )
  const [infoMessage, setInfoMessage] = useState<string | null>(null)

  function switchMode(to: Mode, info?: string) {
    setMode(to)
    setError(null)
    setPassword('')
    setConfirmPassword('')
    setAcceptedPrivacy(false)
    setNome('')
    setTelefone('')
    setNascDiaMes('')
    setTurnstileToken(null)
    if (info) setInfoMessage(info)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setInfoMessage(null)

    if (mode === 'register' && nome.trim().length < 2) {
      setError('Nome deve ter pelo menos 2 caracteres')
      return
    }
    if (mode === 'register' && telefone.replace(/\D/g, '').length < 10) {
      setError('Telefone inválido — ex: (11) 91234-5678')
      return
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('As senhas não coincidem')
      return
    }
    if (mode === 'register' && !acceptedPrivacy) {
      setError('Você precisa aceitar a Política de Privacidade para criar uma conta')
      return
    }
    if (!turnstileToken) {
      setError('Complete a verificação de segurança')
      return
    }

    setStatus('loading')

    if (mode === 'login') {
      const result = await login(email, password, turnstileToken)
      if (result.success) {
        setSuccessEmail(result.email ?? email)
        setStatus('login_success')
      } else {
        setStatus('idle')
        setError(friendlyLoginError(result.error))
        setTurnstileToken(null)
      }
    } else if (mode === 'register') {
      const result = await register(email, password, {
        full_name: nome.trim(),
        telefone: telefone.replace(/\D/g, ''),
        nasc_dia_mes: nascDiaMes || undefined,
        turnstileToken,
      })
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
        setTurnstileToken(null)
      }
    } else {
      try {
        await import('@/lib/apiClient').then(({ apiFetch }) =>
          apiFetch('/api/auth/forgot-password', {
            method: 'POST',
            body: { email, turnstileToken },
          })
        )
        setSuccessEmail(email)
        setStatus('forgot_success')
      } catch {
        setStatus('idle')
        setError('Não foi possível enviar o e-mail. Tente novamente.')
        setTurnstileToken(null)
      }
    }
  }

  const isLoading = status === 'loading'

  return (
    <main
      className="wizard-theme min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: 'var(--wiz-bg)' }}
    >
      {/* Card */}
      <div
        className="rounded-2xl p-8 w-full max-w-sm"
        style={{
          backgroundColor: 'var(--wiz-card)',
          boxShadow: '0 8px 40px rgba(201,122,142,0.15)',
        }}
      >
        {/* Header */}
        <AnimatePresence mode="wait">
          {status === 'idle' || status === 'loading' ? (
            <motion.div
              key="header"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center mb-8"
            >
              <div className="mb-3 flex justify-center" aria-hidden>
                {mode === 'forgot' ? (
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'var(--wiz-rose-light)', border: '2px solid var(--wiz-rose)' }}
                  >
                    <KeyRound size={24} strokeWidth={1.5} style={{ color: 'var(--wiz-rose)' }} />
                  </div>
                ) : (
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'var(--wiz-rose-light)', border: '2px solid var(--wiz-rose)' }}
                  >
                    <TildaIcon name="loveenvelope" size={32} className="text-rose-400" />
                  </div>
                )}
              </div>
              <h1
                className="font-display font-bold text-2xl"
                style={{ color: 'var(--wiz-text)' }}
              >
                {mode === 'login'
                  ? 'Entrar'
                  : mode === 'register'
                  ? 'Criar conta'
                  : 'Recuperar acesso'}
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--wiz-muted)' }}>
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
            <LoginSuccess email={successEmail} onRedirect={() => router.push(next)} />
          )}

          {status === 'register_success' && (
            <RegisterSuccess email={successEmail} onStart={() => router.push(next)} />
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
              {infoMessage && (
                <div
                  className="rounded-xl px-4 py-2"
                  style={{ backgroundColor: 'var(--wiz-ori-bg)', border: '1px solid var(--wiz-border)' }}
                >
                  <p className="text-sm" style={{ color: 'var(--wiz-rose-dark)' }}>{infoMessage}</p>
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
                  className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
                  style={inputStyle}
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setInfoMessage(null) }}
                  maxLength={254}
                  disabled={isLoading}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                />
              </label>

              <AnimatePresence>
                {mode === 'register' && (
                  <motion.label
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col gap-1 overflow-hidden"
                  >
                    <span className="sr-only">Nome completo</span>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Seu nome completo"
                      className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
                      style={inputStyle}
                      value={nome}
                      onChange={(e) => { setNome(e.target.value); setError(null) }}
                      maxLength={100}
                      disabled={isLoading}
                      onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                    />
                  </motion.label>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {mode === 'register' && (
                  <motion.label
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col gap-1 overflow-hidden"
                  >
                    <span className="sr-only">Telefone</span>
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      inputMode="numeric"
                      placeholder="(11) 91234-5678"
                      className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
                      style={inputStyle}
                      value={telefone}
                      onChange={(e) => { setTelefone(maskTelefone(e.target.value)); setError(null) }}
                      disabled={isLoading}
                      onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                    />
                  </motion.label>
                )}
              </AnimatePresence>

              {/* Aniversário do usuário — coletado uma vez aqui; o wizard só confirma. */}
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col gap-1 overflow-hidden"
                  >
                    <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Seu aniversário</span>
                    <BirthdayPicker
                      value={nascDiaMes}
                      onChange={setNascDiaMes}
                      ariaLabelMes="Mês do seu aniversário"
                      ariaLabelDia="Dia do seu aniversário"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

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
                    className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
                    style={inputStyle}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                  />
                </label>
              )}

              {mode === 'login' && (
                <div className="text-right -mt-2">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs transition hover:opacity-80"
                    style={{ color: 'var(--wiz-rose)' }}
                    disabled={isLoading}
                  >
                    Esqueci minha senha
                  </button>
                </div>
              )}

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
                      className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
                      style={inputStyle}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                      onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                    />
                  </motion.label>
                )}
              </AnimatePresence>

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
                      className="mt-0.5 w-4 h-4 flex-shrink-0 accent-pink-500"
                    />
                    <span className="text-xs leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
                      Li e aceito a{' '}
                      <Link href="/privacy" target="_blank" className="underline" style={{ color: 'var(--wiz-rose)' }}>
                        Política de Privacidade
                      </Link>{' '}
                      e os{' '}
                      <Link href="/terms" target="_blank" className="underline" style={{ color: 'var(--wiz-rose)' }}>
                        Termos de Serviço
                      </Link>
                      . Autorizo o tratamento dos meus dados conforme descrito.
                    </span>
                  </motion.label>
                )}
              </AnimatePresence>

              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="rounded-xl px-4 py-2"
                  style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}
                >
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
                <div className="flex justify-center">
                  <Turnstile
                    siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                    onSuccess={setTurnstileToken}
                    onError={() => {
                      setTurnstileToken(null)
                      setError('Falha na verificação de segurança. Recarregue a página.')
                    }}
                    onExpire={() => setTurnstileToken(null)}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !turnstileToken)}
                className="relative py-3 rounded-xl font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--wiz-rose)',
                  boxShadow: isLoading ? 'none' : '0 4px 16px rgba(201,122,142,0.35)',
                }}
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

        {/* Toggle mode */}
        {(status === 'idle' || status === 'loading') && (
          <p className="text-center text-sm mt-6" style={{ color: 'var(--wiz-muted)' }}>
            {mode === 'forgot' ? (
              <>
                Lembrou a senha?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="transition hover:opacity-80"
                  style={{ color: 'var(--wiz-rose)' }}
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
                  className="transition hover:opacity-80"
                  style={{ color: 'var(--wiz-rose)' }}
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
                  className="transition hover:opacity-80"
                  style={{ color: 'var(--wiz-rose)' }}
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// ─── Page wrapper ─────────────────────────────────────────────────────────────

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div
          className="wizard-theme min-h-screen flex items-center justify-center"
          style={{ backgroundColor: 'var(--wiz-bg)' }}
        >
          <p style={{ color: 'var(--wiz-muted)' }}>Carregando...</p>
        </div>
      }
    >
      <AuthForm />
    </Suspense>
  )
}
