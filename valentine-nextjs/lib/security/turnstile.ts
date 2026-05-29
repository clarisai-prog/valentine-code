import 'server-only'

/**
 * Verifica um token Cloudflare Turnstile no servidor.
 * Retorna true se o token for válido.
 * Em desenvolvimento (sem secret configurado), sempre retorna true.
 */
export async function verifyTurnstileToken(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    // Em dev sem secret configurado, aceita mas loga aviso
    if (process.env.NODE_ENV !== 'production') return true
    console.warn('[turnstile] TURNSTILE_SECRET_KEY não configurado')
    return false
  }

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token }),
  })

  if (!res.ok) return false

  const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] }
  return data.success === true
}
