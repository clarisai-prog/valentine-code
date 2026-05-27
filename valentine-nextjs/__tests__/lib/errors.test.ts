import { describe, it, expect } from 'vitest'
import { errors, ApiError } from '@/lib/errors'

describe('errors factory', () => {
  it('unauthenticated → 401 + código UNAUTHENTICATED', () => {
    const err = errors.unauthenticated()
    expect(err.status).toBe(401)
    expect(err.code).toBe('UNAUTHENTICATED')
    expect(err.message).toBe('Não autenticado')
  })

  it('forbidden aceita mensagem customizada', () => {
    const err = errors.forbidden('Acesso negado ao recurso')
    expect(err.status).toBe(403)
    expect(err.message).toBe('Acesso negado ao recurso')
  })

  it('rateLimit carrega resetSec nos details', () => {
    const err = errors.rateLimit(30)
    expect(err.status).toBe(429)
    expect(err.details).toEqual({ resetSec: 30 })
  })

  it('upstream aceita details arbitrários', () => {
    const err = errors.upstream('PagBank indisponível', { retryAfter: 5 })
    expect(err.status).toBe(502)
    expect(err.details).toEqual({ retryAfter: 5 })
  })

  it('validation carrega details de Zod', () => {
    const err = errors.validation([{ path: 'email', message: 'inválido' }])
    expect(err.status).toBe(422)
    expect(err.code).toBe('VALIDATION_ERROR')
  })
})
