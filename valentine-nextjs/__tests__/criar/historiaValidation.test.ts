import { describe, it, expect } from 'vitest'
import {
  isMarcoZeroFuturo,
  isHistoriaValida,
  type HistoriaValidavel,
} from '@/app/criar/_data/historiaValidation'

// "hoje" fixo para tornar os testes determinísticos (não depender da data real).
const HOJE = '2026-06-01'

describe('isMarcoZeroFuturo (#6)', () => {
  it('data passada nunca é futura', () => {
    expect(isMarcoZeroFuturo('2020-01-01', 'comemorar_data', '', HOJE)).toBe(false)
  })

  it('a própria data de hoje não conta como futura', () => {
    expect(isMarcoZeroFuturo(HOJE, 'comemorar_data', '', HOJE)).toBe(false)
  })

  it('data futura é bloqueada em comemorar_data', () => {
    expect(isMarcoZeroFuturo('2030-12-31', 'comemorar_data', '', HOJE)).toBe(true)
  })

  it('exceção do namoro: pedido_especial+namoro permite data futura', () => {
    expect(isMarcoZeroFuturo('2030-12-31', 'pedido_especial', 'namoro', HOJE)).toBe(false)
  })

  it('a exceção só vale para o subtipo namoro, não para outros pedidos', () => {
    expect(isMarcoZeroFuturo('2030-12-31', 'pedido_especial', 'casamento', HOJE)).toBe(true)
  })

  it('string vazia não é futura (nada preenchido ainda)', () => {
    expect(isMarcoZeroFuturo('', 'comemorar_data', '', HOJE)).toBe(false)
    expect(isMarcoZeroFuturo('', 'pedido_especial', 'namoro', HOJE)).toBe(false)
  })

  it('comparação lexicográfica ISO respeita ano/mês/dia', () => {
    // 1 dia depois de hoje → futuro
    expect(isMarcoZeroFuturo('2026-06-02', 'outro', '', HOJE)).toBe(true)
    // 1 dia antes de hoje → ok
    expect(isMarcoZeroFuturo('2026-05-31', 'outro', '', HOJE)).toBe(false)
  })
})

describe('isHistoriaValida (#6 + obrigatórios)', () => {
  const base: HistoriaValidavel = {
    nome_destinatario: 'Julieta',
    marco_zero_data: '2020-01-01',
    momento_tipo: 'comemorar_data',
    momento_subtipo: '',
  }

  it('válida com nome ok, marco preenchido e não-futuro', () => {
    expect(isHistoriaValida(base, HOJE)).toBe(true)
  })

  it('inválida com nome curto (< 2 caracteres)', () => {
    expect(isHistoriaValida({ ...base, nome_destinatario: 'J' }, HOJE)).toBe(false)
  })

  it('inválida sem marco zero', () => {
    expect(isHistoriaValida({ ...base, marco_zero_data: '' }, HOJE)).toBe(false)
  })

  it('inválida com marco zero futuro fora de namoro', () => {
    expect(isHistoriaValida({ ...base, marco_zero_data: '2030-12-31' }, HOJE)).toBe(false)
  })

  it('válida com marco futuro QUANDO é pedido de namoro', () => {
    expect(
      isHistoriaValida(
        { ...base, marco_zero_data: '2030-12-31', momento_tipo: 'pedido_especial', momento_subtipo: 'namoro' },
        HOJE,
      ),
    ).toBe(true)
  })

  it('trata espaços em branco como vazio (trim)', () => {
    expect(isHistoriaValida({ ...base, nome_destinatario: '  ' }, HOJE)).toBe(false)
    expect(isHistoriaValida({ ...base, marco_zero_data: '   ' }, HOJE)).toBe(false)
  })
})
