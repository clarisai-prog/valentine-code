import { describe, it, expect } from 'vitest'
import { calcularSigno } from '@/lib/astrologia/calcularSigno'

describe('calcularSigno', () => {
  it('retorna Áries para 03-21', () => {
    expect(calcularSigno('03-21')).toEqual({ nome: 'Áries', emoji: '♈' })
  })

  it('retorna Capricórnio para 12-22 (cruza ano)', () => {
    expect(calcularSigno('12-22')).toEqual({ nome: 'Capricórnio', emoji: '♑' })
  })

  it('retorna Capricórnio para 01-10 (cruza ano)', () => {
    expect(calcularSigno('01-10')).toEqual({ nome: 'Capricórnio', emoji: '♑' })
  })

  it('retorna null para formato inválido', () => {
    expect(calcularSigno('21-03')).toBeNull()
    expect(calcularSigno('03/21')).toBeNull()
    expect(calcularSigno('')).toBeNull()
  })

  it('retorna null para data inexistente', () => {
    expect(calcularSigno('13-01')).toBeNull()
    expect(calcularSigno('02-30')).toBeNull()
  })

  it('retorna Virgem para 09-15', () => {
    expect(calcularSigno('09-15')).toEqual({ nome: 'Virgem', emoji: '♍' })
  })
})
