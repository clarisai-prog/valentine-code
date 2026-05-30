import { describe, it, expect } from 'vitest'
import { compatibilidade, elementoDoSigno } from '@/lib/astrologia/compatibilidade'

describe('compatibilidade — Modo Destino', () => {
  it('mapeia signo → elemento', () => {
    expect(elementoDoSigno('Áries')).toBe('fogo')
    expect(elementoDoSigno('Touro')).toBe('terra')
    expect(elementoDoSigno('Gêmeos')).toBe('ar')
    expect(elementoDoSigno('Câncer')).toBe('agua')
    expect(elementoDoSigno(null)).toBe(null)
    expect(elementoDoSigno('Inexistente')).toBe(null)
  })

  it('mesmo elemento = score máximo (98)', () => {
    expect(compatibilidade('Áries', 'Leão').score).toBe(98) // fogo+fogo
  })

  it('Fogo + Água = piso (70) — nunca negativo', () => {
    expect(compatibilidade('Áries', 'Câncer').score).toBe(70)
  })

  it('score sempre entre 70 e 98 (piso romântico)', () => {
    const signos = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem']
    for (const a of signos) for (const b of signos) {
      const s = compatibilidade(a, b).score
      expect(s).toBeGreaterThanOrEqual(70)
      expect(s).toBeLessThanOrEqual(98)
    }
  })

  it('é simétrica', () => {
    expect(compatibilidade('Touro', 'Câncer').score).toBe(compatibilidade('Câncer', 'Touro').score)
  })

  it('signo faltando → piso, sem quebrar', () => {
    expect(compatibilidade('Áries', null).score).toBe(70)
    expect(compatibilidade(null, null).score).toBe(70)
  })
})
