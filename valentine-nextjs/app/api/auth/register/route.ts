import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseServer } from '@/lib/supabase/server'
import { ensureUserProfile } from '@/lib/authRepository'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/rateLimit'

export const runtime = 'nodejs'

const RegisterSchema = z.object({
  email: z.string().email('E-mail inválido').max(254).transform((s) => s.toLowerCase().trim()),
  password: z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(128, 'Senha excede o limite de 128 caracteres')
    .refine((s) => /[a-zA-Z]/.test(s) && /[0-9]/.test(s), 'Senha deve conter letras e números'),
})

export const POST = withApi('auth.register', async (req, { ip, log }) => {
  enforceRateLimit(`auth:register:ip:${ip}`, 5, 60 * 60 * 1000)
  const body = await readJson(req)
  const data = RegisterSchema.parse(body)
  enforceRateLimit(`auth:register:email:${data.email}`, 3, 60 * 60 * 1000)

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

  await ensureUserProfile(signup.user.id, signup.user.email ?? data.email)
  log.info('signup_ok', { userId: signup.user.id })
  return jsonOk({ email: signup.user.email ?? data.email })
})
