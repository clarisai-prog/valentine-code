/**
 * Rate limiter em memória com sliding window.
 * Funciona no Node.js runtime da Vercel (serverless functions).
 * Para escala horizontal, substituir por Upstash Redis.
 */

interface Window {
  count: number
  resetAt: number
}

const store = new Map<string, Window>()

// Limpa entradas expiradas a cada 5 minutos para evitar leak de memória
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, win] of store.entries()) {
      if (win.resetAt < now) store.delete(key)
    }
  }, 5 * 60 * 1000)
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
}

/**
 * @param key      identificador único (ex: `login:${ip}`)
 * @param limit    máximo de requisições na janela
 * @param windowMs duração da janela em ms
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now()
  const win = store.get(key)

  if (!win || win.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs }
  }

  if (win.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: win.resetAt }
  }

  win.count++
  return { allowed: true, remaining: limit - win.count, resetAt: win.resetAt }
}
