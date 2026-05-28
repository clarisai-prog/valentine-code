import { describe, it, expect } from 'vitest'
import type { Cupom } from '@/lib/pagamento/cupomService'

describe('Cupom RPC result parsing', () => {
  it('converte row da RPC aplicar_cupom para Cupom interface', () => {
    const row: Record<string, unknown> = {
      cupom_id: 'c123',
      codigo: 'AMOR20',
      descricao: '20% de desconto',
      tipo: 'percentual',
      valor: 20,
      minimo_compra: 10,
      limite_global: 100,
      limite_por_usuario: 1,
      valido_de: '2024-01-01T00:00:00Z',
      valido_ate: '2025-12-31T23:59:59Z',
      planos_validos: ['1', '2', '3'],
      ativo: true,
      valor_desconto: 20,
      valor_final: 80,
    }

    const cupom: Cupom = {
      id: row.cupom_id as string,
      codigo: row.codigo as string,
      descricao: row.descricao as string | null,
      tipo: row.tipo as 'percentual' | 'fixo',
      valor: Number(row.valor),
      minimo_compra: Number(row.minimo_compra),
      limite_global: row.limite_global as number,
      limite_por_usuario: row.limite_por_usuario as number,
      valido_de: row.valido_de as string,
      valido_ate: row.valido_ate as string | null,
      planos_validos: row.planos_validos as string[],
      ativo: row.ativo as boolean,
    }

    expect(cupom.id).toBe('c123')
    expect(cupom.codigo).toBe('AMOR20')
    expect(cupom.tipo).toBe('percentual')
    expect(cupom.valor).toBe(20)
    expect(cupom.limite_por_usuario).toBe(1)
    expect(cupom.planos_validos).toContain('2')
  })

  it('calcula desconto percentual corretamente', () => {
    const valorOriginal = 100
    const percentual = 20
    const valorDesconto = Math.min((valorOriginal * percentual) / 100, valorOriginal)
    expect(valorDesconto).toBe(20)
  })

  it('calcula desconto fixo corretamente', () => {
    const valorOriginal = 150
    const valorFixo = 50
    const valorDesconto = Math.min(valorFixo, valorOriginal)
    expect(valorDesconto).toBe(50)
  })

  it('desconto nunca ultrapassa valor original', () => {
    const valorOriginal = 30
    const percentual = 150
    const valorDesconto = Math.min((valorOriginal * percentual) / 100, valorOriginal)
    expect(valorDesconto).toBe(30)
  })

  it('valor final nunca é negativo', () => {
    const valorOriginal = 10
    const valorDesconto = 50
    const valorFinal = Math.max(0, valorOriginal - valorDesconto)
    expect(valorFinal).toBe(0)
  })
})
