import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { supabaseServer } from '@/lib/supabase/server'
import { errors } from '@/lib/errors'
import { readJson } from '@/lib/http'
import { z } from 'zod'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'

export const runtime = 'nodejs'

const Schema = z.object({
  password: z.string().min(1, 'Senha obrigatória'),
})

export const DELETE = withApi('auth.delete_account', async (req, { log }) => {
  const user = await requireUser()
  await enforceRateLimitDistributed(`auth:delete:${user.id}`, 3, 60 * 60 * 1000)

  const body = await readJson(req)
  const { password } = Schema.parse(body)

  // Revalida a senha antes de deletar — evita que sessão roubada apague a conta.
  const supabase = await supabaseServer()
  const { error: reAuthError } = await supabase.auth.signInWithPassword({
    email: user.email!,
    password,
  })
  if (reAuthError) {
    throw errors.unauthenticated('Senha incorreta')
  }

  // Deleta o usuário do Supabase Auth.
  // O CASCADE no banco garante: profiles → projects → sections, uploads, analytics, etc.
  const { error } = await supabaseAdmin().auth.admin.deleteUser(user.id)
  if (error) {
    log.error('delete_account_failed', { userId: user.id, msg: error.message })
    throw errors.internal('Não foi possível deletar a conta')
  }

  log.info('account_deleted', { userId: user.id })
  return jsonOk({ deleted: true })
})
