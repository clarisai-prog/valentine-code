import { describe, it, expect } from 'vitest'
import {
  gerarCodigoProtecao,
  gerarLinkHash,
  calcularExpiracao,
} from '@/lib/repositories/presenteRepository'

describe('presenteRepository helpers', () => {
  it('gera código de proteção com 8 caracteres alfanuméricos (base32-safe)', () => {
    const code = gerarCodigoProtecao()
    expect(code).toHaveLength(8)
    expect(/^[A-Z0-9]+$/.test(code)).toBe(true)
    // não deve conter caracteres ambíguos (O, I, 0, 1) — verificar alfabeto permitido
    expect(/[OI01]/.test(code)).toBe(false)
  })

  it('gera link hash com 12 caracteres minúsculos ou dígitos', () => {
    const hash = gerarLinkHash()
    expect(hash).toHaveLength(12)
    expect(/^[a-z0-9]+$/.test(hash)).toBe(true)
  })

  it('link hash sempre casa com a regex de slug aceita por /p/[slug]', () => {
    // A página `/p/[slug]` e o generateMetadata só aceitam /^[a-z0-9]{12}$/.
    // Se o gerador divergir desse contrato, todo link gerado vira 404.
    const slugRegex = /^[a-z0-9]{12}$/
    for (let i = 0; i < 200; i++) {
      expect(slugRegex.test(gerarLinkHash())).toBe(true)
    }
  })

  it('calcula expiração corretamente para cada plano', () => {
    const now = new Date()
    const exp1 = calcularExpiracao(1)
    const exp2 = calcularExpiracao(2)
    const exp3 = calcularExpiracao(3)

    expect(exp1.getMonth()).toBe((now.getMonth() + 3) % 12)
    expect(exp2.getMonth()).toBe((now.getMonth() + 6) % 12)
    expect(exp3.getMonth()).toBe((now.getMonth() + 12) % 12)
  })

  it('gera códigos únicos em múltiplas chamadas', () => {
    const codes = new Set(Array.from({ length: 100 }, gerarCodigoProtecao))
    expect(codes.size).toBe(100)
  })
})
