import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseServer } from '@/lib/supabase/server'
import { ensureUserProfile } from '@/lib/auth/authRepository'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'
import { verifyTurnstileToken } from '@/lib/security/turnstile'

export const runtime = 'nodejs'

const RegisterSchema = z.object({
  email: z.string().email('E-mail inválido').max(254).transform((s) => s.toLowerCase().trim()),
  password: z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(128, 'Senha excede o limite de 128 caracteres')
    .refine((s) => /[a-zA-Z]/.test(s) && /[0-9]/.test(s), 'Senha deve conter letras e números'),
  full_name: z.string().min(1).max(100).transform((s) => s.trim()).optional(),
  telefone: z.string().regex(/^\+?[1-9]\d{7,14}$/).optional(),
  // Aniversário do usuário (MM-DD) — coletado no cadastro; o wizard só confirma.
  nasc_dia_mes: z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).optional(),
  turnstileToken: z.string().min(1, 'Verificação de segurança obrigatória'),
})

export const POST = withApi('auth.register', async (req, { ip, log }) => {
  await enforceRateLimitDistributed(`auth:register:ip:${ip}`, 5, 60 * 60 * 1000)
  const body = await readJson(req)
  const data = RegisterSchema.parse(body)

  // Verificação anti-bot (Cloudflare Turnstile)
  const turnstileOk = await verifyTurnstileToken(data.turnstileToken)
  if (!turnstileOk) {
    log.warn('register_turnstile_rejeitado', { ip })
    throw errors.badRequest('Verificação de segurança falhou')
  }

  await enforceRateLimitDistributed(`auth:register:email:${data.email}`, 3, 60 * 60 * 1000)

  const supabase = await supabaseServer()
  const { data: signup, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
  })
  if (error) {
    log.warn('signup_failed', { msg: error.message })
    const msg = error.message.toLowerCase()
    if (msg.includes('already registered') || msg.includes('already been registered')) {
      throw errors.conflict('Este email já possui uma conta')
    }
    throw errors.badRequest(error.message)
  }
  if (!signup.user) throw errors.internal('Falha ao criar usuário')

  const profile = await ensureUserProfile(signup.user.id, signup.user.email ?? data.email)

  // Atualizar full_name, telefone e aniversário se fornecidos
  if (data.full_name || data.telefone || data.nasc_dia_mes) {
    const { supabaseAdmin } = await import('@/lib/supabase/admin')
    await supabaseAdmin()
      .from('profiles')
      .update({
        ...(data.full_name ? { full_name: data.full_name } : {}),
        ...(data.telefone ? { telefone: data.telefone } : {}),
        ...(data.nasc_dia_mes ? { nasc_dia_mes: data.nasc_dia_mes } : {}),
      })
      .eq('id', profile.id)
  }

  log.info('signup_ok', { userId: signup.user.id })
  return jsonOk({ email: signup.user.email ?? data.email })
})
