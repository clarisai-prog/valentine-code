import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { errors } from '@/lib/errors'
import { searchYoutubeMusic, type YoutubeTrack } from '@/lib/youtube/search'

export const runtime = 'nodejs'

// Cache server-side em memória, por query normalizada (~24h).
// Economiza cota (search.list = 100 unidades) entre buscas iguais de qualquer
// usuário na mesma instância. NÃO é compartilhado entre lambdas — em escala,
// migrar para Upstash (UPSTASH_REDIS_REST_URL já existe no env). Suficiente p/ MVP.
const CACHE_TTL_MS = 24 * 60 * 60 * 1000
const MAX_CACHE_KEYS = 5_000
const cache = new Map<string, { expiresAt: number; results: YoutubeTrack[] }>()

function cacheKey(q: string) {
  return q.toLowerCase().trim().replace(/\s+/g, ' ')
}

function getCached(q: string): YoutubeTrack[] | null {
  const hit = cache.get(cacheKey(q))
  if (!hit) return null
  if (hit.expiresAt < Date.now()) {
    cache.delete(cacheKey(q))
    return null
  }
  return hit.results
}

function setCached(q: string, results: YoutubeTrack[]) {
  if (cache.size > MAX_CACHE_KEYS) {
    // GC simples: limpa expirados; se ainda cheio, esvazia (teto de memória).
    const now = Date.now()
    for (const [k, v] of cache.entries()) if (v.expiresAt < now) cache.delete(k)
    if (cache.size > MAX_CACHE_KEYS) cache.clear()
  }
  cache.set(cacheKey(q), { expiresAt: Date.now() + CACHE_TTL_MS, results })
}

export const GET = withApi('youtube:search', async (req: NextRequest, { log }) => {
  const user = await requireUser()

  const q = (new URL(req.url).searchParams.get('q') ?? '').trim()
  if (q.length < 2) return jsonOk({ results: [], cached: false })
  if (q.length > 120) throw errors.badRequest('Busca muito longa')

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    // Sem chave: o wizard cai no fallback "colar link". Sinaliza claramente.
    throw errors.notImplemented('Busca de músicas indisponível no momento. Cole o link da música.')
  }

  const cached = getCached(q)
  if (cached) return jsonOk({ results: cached, cached: true })

  // Rate limit só para chamadas que vão DE FATO bater na API (cache não conta).
  // 30 buscas reais / min por usuário — protege a cota global de abuso.
  enforceRateLimit(`youtube:search:${user.id}`, 30, 60 * 1000)

  const results = await searchYoutubeMusic(q, apiKey)
  setCached(q, results)
  log.info('youtube_search', { userId: user.id, q, n: results.length })

  return jsonOk({ results, cached: false })
})
