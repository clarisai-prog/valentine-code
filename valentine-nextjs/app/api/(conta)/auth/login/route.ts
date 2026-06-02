import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseServer } from '@/lib/supabase/server'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'

import { verifyTurnstileToken } from '@/lib/security/turnstile'

export const runtime = 'nodejs'

const LoginSchema = z.object({
  email: z.string().email('E-mail inválido').max(254).transform((s) => s.toLowerCase().trim()),
  password: z.string().min(1).max(128),
  turnstileToken: z.string().min(1, 'Verificação de segurança obrigatória'),
})

export const POST = withApi('auth.login', async (req, { ip, log }) => {
  // Camada 1: contra brute-force por IP.
  await enforceRateLimitDistributed(`auth:login:ip:${ip}`, 10, 15 * 60 * 1000)
  const body = await readJson(req)
  const data = LoginSchema.parse(body)

  // Camada 1.5: verificação anti-bot (Cloudflare Turnstile)
  const turnstileOk = await verifyTurnstileToken(data.turnstileToken)
  if (!turnstileOk) {
    log.warn('login_turnstile_rejeitado', { ip })
    throw errors.unauthenticated('Verificação de segurança falhou')
  }

  // Camada 2: contra credential-stuffing por conta-alvo (mesmo se atacante distribuir IPs).
  await enforceRateLimitDistributed(`auth:login:email:${data.email}`, 6, 15 * 60 * 1000)

  const supabase = await supabaseServer()
  const { data: result, error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  })

  if (error || !result.user) {
    log.warn('login_failed', { msg: error?.message })
    // Resposta uniforme — não revela se o e-mail existe.
    throw errors.unauthenticated('Credenciais inválidas')
  }

  log.info('login_ok', { userId: result.user.id })
  return jsonOk({ email: result.user.email, id: result.user.id })
})
