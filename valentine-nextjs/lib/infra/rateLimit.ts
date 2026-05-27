// Rate limiter em memória com sliding window simples.
//
// IMPORTANTE — limites em produção:
//   • Em serverless (Vercel), cada instância de lambda tem memória própria.
//     Atacantes distribuídos podem multiplicar o limite efetivo pelo número
//     de cold starts. Para taxas críticas (auth/register/upload), considere
//     mover para Vercel KV / Upstash Redis. Esta camada continua sendo o
//     primeiro escudo (custo zero, latência zero, cobre 90% dos abusos triviais).
//   • Não considere o limit aqui como compliance — controles realmente fortes
//     são reforçados por WAF da plataforma e pelas constraints/policies do DB.

interface Window {
  count: number
  resetAt: number
}

const store = new Map<string, Window>()
const MAX_KEYS = 50_000 // teto preventivo de footprint de memória

// GC periódico, evita leak. Apenas em runtime que tem setInterval (Node, não edge).
if (typeof setInterval !== 'undefined' && typeof process !== 'undefined') {
  const interval = setInterval(() => {
    const now = Date.now()
    for (const [key, win] of store.entries()) {
      if (win.resetAt < now) store.delete(key)
    }
  }, 5 * 60 * 1000)
  // Não impede o processo de encerrar em testes/CI.
  if (typeof interval === 'object' && 'unref' in interval) interval.unref()
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: number
  resetInSec: number
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  const win = store.get(key)

  // GC defensivo caso o set principal não tenha rodado (edge runtime sem timers)
  if (store.size > MAX_KEYS) {
    for (const [k, v] of store.entries()) {
      if (v.resetAt < now) store.delete(k)
      if (store.size <= MAX_KEYS / 2) break
    }
  }

  if (!win || win.resetAt < now) {
    const resetAt = now + windowMs
    store.set(key, { count: 1, resetAt })
    return { allowed: true, remaining: limit - 1, resetAt, resetInSec: Math.ceil(windowMs / 1000) }
  }

  if (win.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: win.resetAt,
      resetInSec: Math.max(1, Math.ceil((win.resetAt - now) / 1000)),
    }
  }

  win.count++
  return {
    allowed: true,
    remaining: limit - win.count,
    resetAt: win.resetAt,
    resetInSec: Math.max(1, Math.ceil((win.resetAt - now) / 1000)),
  }
}

import { errors } from '../errors'

// Atalho idiomático: bloqueia a rota e devolve 429 com Retry-After se exceder.
export function enforceRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const res = rateLimit(key, limit, windowMs)
  if (!res.allowed) throw errors.rateLimit(res.resetInSec)
  return res
}
