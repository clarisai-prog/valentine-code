import { describe, it, expect } from 'vitest'
import { safeNextPath } from '@/lib/safeRedirect'

describe('safeNextPath', () => {
  it('retorna fallback para input nulo ou vazio', () => {
    expect(safeNextPath(null)).toBe('/dashboard')
    expect(safeNextPath(undefined)).toBe('/dashboard')
    expect(safeNextPath('')).toBe('/dashboard')
    expect(safeNextPath('   ')).toBe('/dashboard')
  })

  it('aceita caminhos relativos simples', () => {
    expect(safeNextPath('/criar')).toBe('/criar')
    expect(safeNextPath('/dashboard/presentes')).toBe('/dashboard/presentes')
  })

  it('rejeita URLs absolutas e protocol-relative', () => {
    expect(safeNextPath('https://evil.com')).toBe('/dashboard')
    expect(safeNextPath('http://localhost:3000')).toBe('/dashboard')
    expect(safeNextPath('//evil.com')).toBe('/dashboard')
  })

  it('rejeita protocolos esotéricos (javascript, data, etc)', () => {
    expect(safeNextPath('javascript:alert(1)')).toBe('/dashboard')
    expect(safeNextPath('data:text/html,<script>alert(1)</script>')).toBe('/dashboard')
  })

  it('rejeita caminhos com backslash (Windows paths / escape)', () => {
    expect(safeNextPath('/\\evil')).toBe('/dashboard')
    expect(safeNextPath('\\server\share')).toBe('/dashboard')
  })
})
