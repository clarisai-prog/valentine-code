import { describe, it, expect } from 'vitest'
import {
  PLANO_PRECOS,
  PLANO_NOMES,
  PLANO_LIMITE_FOTOS,
  PLANO_LIMITE_PLAYLIST,
  PLANO_PERMANENTE,
  ADDON_PRECOS,
  PLANO_INCLUI_ADDONS,
} from '@/lib/presente/presenteConfig'

describe('presenteConfig', () => {
  it('PLANO_PRECOS tem valores esperados', () => {
    expect(PLANO_PRECOS[1]).toBe(47)
    expect(PLANO_PRECOS[2]).toBe(79)
    expect(PLANO_PRECOS[3]).toBe(97)
  })

  it('PLANO_NOMES tem nomes legíveis', () => {
    expect(PLANO_NOMES[1]).toBe('Essencial')
    expect(PLANO_NOMES[2]).toBe('Universo')
    expect(PLANO_NOMES[3]).toBe('Amor Eterno')
  })

  it('PLANO_LIMITE_FOTOS cresce com o plano', () => {
    expect(PLANO_LIMITE_FOTOS[1]).toBeLessThan(PLANO_LIMITE_FOTOS[2])
  })

  it('PLANO_PERMANENTE: plano 3 é permanente', () => {
    expect(PLANO_PERMANENTE[1]).toBe(false)
    expect(PLANO_PERMANENTE[2]).toBe(false)
    expect(PLANO_PERMANENTE[3]).toBe(true)
  })

  it('ADDON_PRECOS tem valores fixos', () => {
    expect(ADDON_PRECOS.jornada).toBe(19)
    expect(ADDON_PRECOS.ceu_estelar).toBe(19)
    expect(ADDON_PRECOS.momento_final).toBe(27)
  })

  it('PLANO_INCLUI_ADDONS: Ori+ inclui jornada e ceu_estelar', () => {
    expect(PLANO_INCLUI_ADDONS[2]).toContain('jornada')
    expect(PLANO_INCLUI_ADDONS[2]).toContain('ceu_estelar')
    expect(PLANO_INCLUI_ADDONS[2]).not.toContain('momento_final')
  })
})
