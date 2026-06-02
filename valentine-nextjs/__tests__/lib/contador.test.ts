import { describe, it, expect } from 'vitest'
import { getContadorTexto } from '@/lib/presente/contador'

describe('getContadorTexto', () => {
  it('retorna texto para universo + tipo válidos', () => {
    const t = getContadorTexto('viagem', 'tornamos_casal')
    expect(t).not.toBeNull()
    expect(t!.frase_abertura).toContain('aventura')
    expect(t!.is_teaser).toBe(false)
  })

  it('retorna frase teaser para pedido_namoro', () => {
    const t = getContadorTexto('musica', 'pedido_namoro')
    expect(t).not.toBeNull()
    expect(t!.is_teaser).toBe(true)
    expect(t!.frase_fechamento).toBeNull()
  })

  it('retorna null para universo inexistente', () => {
    expect(getContadorTexto('inexistente', 'tornamos_casal')).toBeNull()
  })

  it('retorna null para tipo inexistente', () => {
    expect(getContadorTexto('viagem', 'tipo_inexistente' as never)).toBeNull()
  })

  it('cobre todos os 12 universos', () => {
    const universos = ['viagem','historias','gamer','musica','evolucao','futebol','pet','astros','anime','motores','agro','fe']
    for (const u of universos) {
      expect(getContadorTexto(u, 'tornamos_casal')).not.toBeNull()
    }
  })
})
