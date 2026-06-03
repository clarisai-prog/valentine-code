import { describe, it, expect } from 'vitest'
import { extrairPerfilCasal, perfilParaPrompt } from '@/lib/presente/perfilCasal'

describe('perfilCasal — extração de metadados_casal', () => {
  it('extrai personalidades/hobbies/estilo; ignora lixo', () => {
    const p = extrairPerfilCasal({
      personalidades: ['aventureiro', 'caseiro'],
      hobbies: ['gamer', 'viagem'],
      estilo_ambiente: 'praia',
      cidade_encontro: 'Recife', // não-perfil — ignorado
    })
    expect(p.personalidades).toEqual(['aventureiro', 'caseiro'])
    expect(p.hobbies).toEqual(['gamer', 'viagem'])
    expect(p.estiloAmbiente).toBe('praia')
  })

  it('tolera null/undefined/shapes errados', () => {
    expect(extrairPerfilCasal(null)).toEqual({ personalidades: [], hobbies: [], estiloAmbiente: '' })
    expect(extrairPerfilCasal({ hobbies: 'nope' })).toEqual({ personalidades: [], hobbies: [], estiloAmbiente: '' })
  })
})

describe('perfilCasal — linhas de prompt (id→label)', () => {
  it('traduz hobby ids p/ rótulos sem emoji e estilo p/ label', () => {
    const linhas = perfilParaPrompt({
      personalidades: ['aventureiro'],
      hobbies: ['gamer', 'viagem'],
      estilo_ambiente: 'praia',
    })
    expect(linhas).toContain('Personalidades do casal: aventureiro')
    expect(linhas).toContain('Interesses e hobbies: Games, Viagem')
    expect(linhas).toContain('Estilo/ambiente do casal: Praia')
  })

  it('sem perfil → array vazio (prompt fica intacto)', () => {
    expect(perfilParaPrompt({})).toEqual([])
    expect(perfilParaPrompt(null)).toEqual([])
  })

  it('hobby id desconhecido cai no próprio id (não quebra)', () => {
    expect(perfilParaPrompt({ hobbies: ['xyz_inexistente'] })).toEqual([
      'Interesses e hobbies: xyz_inexistente',
    ])
  })
})
