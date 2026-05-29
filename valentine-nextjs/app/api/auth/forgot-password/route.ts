import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseServer } from '@/lib/supabase/server'
import { readJson } from '@/lib/http'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'
import { env } from '@/lib/env'
import { verifyTurnstileToken } from '@/lib/security/turnstile'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

const Schema = z.object({
  email: z.string().email('E-mail inválido').max(254).transform((s) => s.toLowerCase().trim()),
  turnstileToken: z.string().min(1, 'Verificação de segurança obrigatória'),
})

export const POST = withApi('auth.forgot_password', async (req, { ip, log }) => {
  await enforceRateLimitDistributed(`auth:forgot:ip:${ip}`, 3, 15 * 60 * 1000)

  const body = await readJson(req)
  const { email, turnstileToken } = Schema.parse(body)

  // Verificação anti-bot (Cloudflare Turnstile)
  const turnstileOk = await verifyTurnstileToken(turnstileToken)
  if (!turnstileOk) {
    log.warn('forgot_password_turnstile_rejeitado', { ip })
    throw errors.badRequest('Verificação de segurança falhou')
  }

  await enforceRateLimitDistributed(`auth:forgot:email:${email}`, 2, 60 * 60 * 1000)

  const supabase = await supabaseServer()
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${env.NEXT_PUBLIC_BASE_URL}/auth/callback?type=recovery`,
  })

  // Sempre retorna sucesso — não revela se o e-mail existe ou não.
  log.info('forgot_password_sent', { email })
  return jsonOk({ sent: true })
})
