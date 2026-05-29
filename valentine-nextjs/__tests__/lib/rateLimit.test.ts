import { describe, it, expect, vi } from 'vitest'
import { rateLimit, enforceRateLimit } from '@/lib/helpers/rateLimit'

describe('rateLimit', () => {
  it('permite a primeira requisição dentro da janela', () => {
    const res = rateLimit('ip:1', 3, 60_000)
    expect(res.allowed).toBe(true)
    expect(res.remaining).toBe(2)
  })

  it('bloqueia após exceder o limite', () => {
    rateLimit('ip:2', 2, 60_000)
    rateLimit('ip:2', 2, 60_000)
    const res = rateLimit('ip:2', 2, 60_000)
    expect(res.allowed).toBe(false)
    expect(res.remaining).toBe(0)
  })

  it('reseta o contador após a janela expirar', async () => {
    const windowMs = 10
    const first = rateLimit('ip:3', 1, windowMs)
    expect(first.allowed).toBe(true)

    await new Promise((r) => setTimeout(r, windowMs + 5))
    const second = rateLimit('ip:3', 1, windowMs)
    expect(second.allowed).toBe(true)
  })

  it('retorna resetInSec coerente', () => {
    const res = rateLimit('ip:4', 1, 60_000)
    expect(res.resetInSec).toBeGreaterThanOrEqual(1)
    expect(res.resetInSec).toBeLessThanOrEqual(60)
  })
})

describe('enforceRateLimit', () => {
  it('lança ApiError 429 quando limite é excedido', () => {
    enforceRateLimit('ip:5', 1, 60_000)
    expect(() => enforceRateLimit('ip:5', 1, 60_000)).toThrowError(/Muitas requisições/)
  })
})
