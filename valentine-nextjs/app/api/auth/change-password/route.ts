import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseServer } from '@/lib/supabase/server'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

export const runtime = 'nodejs'

const Schema = z.object({
  currentPassword: z.string().min(1, 'Senha atual obrigatória'),
  newPassword: z
    .string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(128)
    .refine((s) => /[a-zA-Z]/.test(s) && /[0-9]/.test(s), 'Senha deve conter letras e números'),
})

export const POST = withApi('auth.change_password', async (req, { ip, log }) => {
  enforceRateLimit(`auth:change-pass:ip:${ip}`, 5, 15 * 60 * 1000)

  const user = await requireUser()
  const body = await readJson(req)
  const { currentPassword, newPassword } = Schema.parse(body)

  if (currentPassword === newPassword) {
    throw errors.badRequest('A nova senha deve ser diferente da atual')
  }

  const supabase = await supabaseServer()

  // Revalida a senha atual antes de alterar
  const { error: reAuthError } = await supabase.auth.signInWithPassword({
    email: user.email!,
    password: currentPassword,
  })
  if (reAuthError) throw errors.unauthenticated('Senha atual incorreta')

  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) {
    log.warn('change_password_failed', { userId: user.id, msg: error.message })
    throw errors.internal('Não foi possível alterar a senha')
  }

  log.info('change_password_ok', { userId: user.id })
  return jsonOk({ changed: true })
})
