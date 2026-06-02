import { describe, it, expect } from 'vitest'
import { cleanTitle, cleanChannelName } from '@/lib/youtube/cleanTitle'

describe('cleanChannelName', () => {
  it('remove " - Topic"', () => {
    expect(cleanChannelName('Coldplay - Topic')).toBe('Coldplay')
  })
  it('remove sufixo VEVO', () => {
    expect(cleanChannelName('ColdplayVEVO')).toBe('Coldplay')
  })
  it('remove "Official"/"Oficial"', () => {
    expect(cleanChannelName('Anitta Official')).toBe('Anitta')
    expect(cleanChannelName('Anitta Oficial')).toBe('Anitta')
  })
  it('preserva canal já limpo', () => {
    expect(cleanChannelName('Coldplay')).toBe('Coldplay')
  })
})

describe('cleanTitle', () => {
  it('remove "(Official Video)" e similares', () => {
    const r = cleanTitle('Yellow (Official Video)', 'Coldplay')
    expect(r.titulo).toBe('Yellow')
    expect(r.artista).toBe('Coldplay')
    expect(r.cleaned).toBe(true)
  })

  it('remove "[Lyrics]"', () => {
    expect(cleanTitle('Hymn for the Weekend [Lyrics]', 'Coldplay').titulo).toBe(
      'Hymn for the Weekend',
    )
  })

  it('separa "Artista - Título" quando o canal confirma', () => {
    const r = cleanTitle('Coldplay - Yellow (Official Video)', 'Coldplay - Topic')
    expect(r.titulo).toBe('Yellow')
    expect(r.artista).toBe('Coldplay')
  })

  it('NÃO separa no traço quando o canal não bate (evita falso positivo)', () => {
    const r = cleanTitle('Receita de bolo - passo a passo', 'Canal da Vovó')
    expect(r.titulo).toBe('Receita de bolo - passo a passo')
    expect(r.artista).toBe('Canal da Vovó')
  })

  it('colapsa espaços duplos e dá trim', () => {
    const r = cleanTitle('Paradise   (Official Video)  ', 'Coldplay')
    expect(r.titulo).toBe('Paradise')
  })

  it('marca cleaned=false quando nada muda', () => {
    expect(cleanTitle('Paradise', 'Coldplay').cleaned).toBe(false)
  })
})
