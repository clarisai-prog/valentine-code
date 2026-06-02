import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseServer } from '@/lib/supabase/server'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

export const runtime = 'nodejs'

const Schema = z.object({
  password: z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(128)
    .refine((s) => /[a-zA-Z]/.test(s) && /[0-9]/.test(s), 'Senha deve conter letras e números'),
})

export const POST = withApi('auth.reset_password', async (req, { log, ip }) => {
  enforceRateLimit(`auth:reset-pass:ip:${ip}`, 5, 15 * 60 * 1000)
  const supabase = await supabaseServer()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw errors.unauthenticated('Sessão de recuperação expirada. Solicite um novo link.')

  const body = await readJson(req)
  const { password } = Schema.parse(body)

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    log.warn('reset_password_failed', { userId: user.id, msg: error.message })
    throw errors.badRequest('Não foi possível redefinir a senha. Solicite um novo link.')
  }

  log.info('reset_password_ok', { userId: user.id })
  return jsonOk({ reset: true })
})
