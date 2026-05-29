import 'server-only'
import { ApiError } from '../errors'
import { enforceRateLimit } from './rateLimit'

// Tipos extraídos para evitar importação estática que quebra edge runtime.
type Duration = `${number} ${'ms' | 's' | 'm' | 'h' | 'd'}`

let cachedRedis: import('@upstash/redis').Redis | null = null
const limiters = new Map<string, import('@upstash/ratelimit').Ratelimit>()

function getRedis(): import('@upstash/redis').Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  if (!cachedRedis) {
    // Importação dinâmica síncrona — segura em Node runtime.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Redis } = require('@upstash/redis') as typeof import('@upstash/redis')
    cachedRedis = new Redis({ url, token })
  }
  return cachedRedis
}

function getLimiter(
  limit: number,
  windowMs: number,
): import('@upstash/ratelimit').Ratelimit | null {
  const redis = getRedis()
  if (!redis) return null

  const cacheKey = `${limit}:${windowMs}`
  if (!limiters.has(cacheKey)) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Ratelimit } = require('@upstash/ratelimit') as typeof import('@upstash/ratelimit')
    const window: Duration = `${Math.ceil(windowMs / 1000)} s`
    limiters.set(
      cacheKey,
      new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, window),
        analytics: false,
        prefix: 'vday:rl',
      }),
    )
  }
  return limiters.get(cacheKey)!
}

/**
 * Rate limiter distribuído via Upstash Redis.
 * Fallback automático para in-memory quando Upstash não estiver configurado.
 * Em falha de Redis, fail-open (permite a requisição) — exceto se for ApiError.
 */
export async function enforceRateLimitDistributed(
  identifier: string,
  limit: number,
  windowMs: number,
): Promise<void> {
  const limiter = getLimiter(limit, windowMs)

  if (!limiter) {
    // Sem Redis configurado — usar in-memory como fallback.
    enforceRateLimit(identifier, limit, windowMs)
    return
  }

  try {
    const { success, reset } = await limiter.limit(identifier)
    if (!success) {
      const resetInSec = Math.max(1, Math.ceil((reset - Date.now()) / 1000))
      // Importação inline para não poluir o módulo com dependência circular.
      const { errors } = await import('../errors')
      throw errors.rateLimit(resetInSec)
    }
  } catch (err) {
    if (err instanceof ApiError) throw err
    // Redis indisponível — fail-open para não derrubar o site.
    console.warn('[rateLimitRedis] Redis indisponível, fail-open:', (err as Error).message)
  }
}
