import { describe, it, expect } from 'vitest'
import {
  equatorialToHorizontal,
  gmstDeg,
  localSiderealTimeDeg,
  localToJulianDate,
  norm360,
  projectAzimuthal,
} from '@/lib/astro/projection'
import { moonPhase } from '@/lib/astro/moonPhase'
import { moonPosition } from '@/lib/astro/moonPosition'
import { signoToConstelacao } from '@/lib/astro/signos'
import { renderSkySvg } from '@/lib/astro/renderSkySvg'
import { renderConnectionSky } from '@/lib/astro/renderConnectionSky'
import { PRINT_FORMATS, isPrintFormat } from '@/lib/astro/printFormats'

// Caso de referência validado contra a AstronomyAPI (/bodies/positions):
// São Paulo, 2022-02-14 meia-noite local. lat=-23.5505 lon=-46.6333.
const SP = { dateISO: '2022-02-14', lat: -23.5505, lon: -46.6333 }

describe('projection — fundação validada', () => {
  it('localToJulianDate converte local→UTC (offset -3h SP)', () => {
    // meia-noite local SP = 03:00 UTC → JD 2459624.625
    const jd = localToJulianDate(SP.dateISO, SP.lon, 0)
    expect(jd).toBeCloseTo(2459624.625, 3)
  })

  it('gmst/LST batem com o valor de referência (~142.5°)', () => {
    const jd = localToJulianDate(SP.dateISO, SP.lon, 0)
    expect(localSiderealTimeDeg(jd, SP.lon)).toBeCloseTo(142.49, 1)
  })

  it('norm360 normaliza para [0,360)', () => {
    expect(norm360(-10)).toBe(350)
    expect(norm360(370)).toBe(10)
    expect(gmstDeg(2451545)).toBeGreaterThanOrEqual(0)
  })

  it('uma estrela no meridiano (HA=0) culmina ao sul/norte conforme a latitude', () => {
    // Para observador no Sul, um objeto com Dec = lat culmina no zênite (alt≈90).
    const lst = 0
    const h = equatorialToHorizontal(0 /*RA=LST → HA=0*/, SP.lat, lst, SP.lat)
    expect(h.alt).toBeCloseTo(90, 0)
  })

  it('não retorna NaN no zênite nem em latitude polar (clamp)', () => {
    const zen = equatorialToHorizontal(0, SP.lat, 0, SP.lat) // estrela no zênite (HA=0, dec=lat)
    expect(Number.isNaN(zen.alt)).toBe(false)
    expect(Number.isNaN(zen.az)).toBe(false)
    expect(zen.alt).toBeCloseTo(90, 0)
    const polo = equatorialToHorizontal(123, 45, 200, 90) // observador no polo
    expect(Number.isNaN(polo.alt)).toBe(false)
    expect(Number.isNaN(polo.az)).toBe(false)
  })

  it('projeção azimutal: zênite no centro, horizonte na borda', () => {
    const zenite = projectAzimuthal(90, 0, 430)
    expect(zenite.x).toBeCloseTo(0, 6)
    expect(zenite.y).toBeCloseTo(0, 6)
    const horizonteN = projectAzimuthal(0, 0, 430) // N no topo (y negativo)
    expect(horizonteN.y).toBeCloseTo(-430, 0)
    const horizonteL = projectAzimuthal(0, 90, 430) // Leste à esquerda (x negativo)
    expect(horizonteL.x).toBeCloseTo(-430, 0)
  })
})

describe('moonPhase', () => {
  it('2022-02-14 em SP = crescente gibosa ~94% (bate com AstronomyAPI)', () => {
    const mp = moonPhase(SP.dateISO, SP.lon)
    expect(mp.nome).toBe('Crescente gibosa')
    expect(mp.illum).toBeGreaterThan(0.9)
    expect(mp.phase).toBeLessThan(0.5) // crescente
  })

  it('datas conhecidas de lua nova/cheia', () => {
    expect(moonPhase('2000-01-06', 0).nome).toBe('Nova') // época base
    // ~14.77 dias depois = cheia
    expect(moonPhase('2000-01-21', 0).illum).toBeGreaterThan(0.95)
  })
})

describe('moonPosition', () => {
  it('bate com o exemplo trabalhado de Meeus 47.a (±0.5°)', () => {
    // JD 2448724.5 (1992-04-12 0h TD) → α≈134.69°, δ≈13.77° (Meeus, série completa)
    const r = moonPosition(2448724.5)
    expect(r.ra).toBeCloseTo(134.69, 0)
    expect(r.dec).toBeCloseTo(13.77, 0)
  })
  it('RA normalizada em [0,360) e Dec dentro de ±29° (limite lunar)', () => {
    const r = moonPosition(2459624.625) // presente de teste
    expect(r.ra).toBeGreaterThanOrEqual(0)
    expect(r.ra).toBeLessThan(360)
    expect(Math.abs(r.dec)).toBeLessThan(29)
  })
})

describe('signoToConstelacao', () => {
  it('mapeia signo PT (com acento/maiúscula) → id IAU + rótulo', () => {
    expect(signoToConstelacao('Leão')).toEqual({ id: 'Leo', label: 'Leão' })
    expect(signoToConstelacao('escorpião')).toEqual({ id: 'Sco', label: 'Escorpião' })
    expect(signoToConstelacao('  Peixes ')).toEqual({ id: 'Psc', label: 'Peixes' })
  })
  it('retorna null p/ desconhecido/nulo', () => {
    expect(signoToConstelacao(null)).toBeNull()
    expect(signoToConstelacao('ofiúco')).toBeNull()
  })
})

describe('renderSkySvg', () => {
  const con = signoToConstelacao('leão')!
  const base = renderSkySvg(
    { ...SP, nomes: 'A & B', cidade: 'São Paulo', signoConstelacao: con.id, signoLabel: con.label },
    { theme: 'noite' }
  )

  it('produz SVG válido com muitas estrelas acima do horizonte', () => {
    expect(base.svg.startsWith('<svg')).toBe(true)
    expect(base.svg).toContain('</svg>')
    expect(base.starsVisible).toBeGreaterThan(2000)
    expect(base.starsVisible).toBeLessThan(5044) // < total do catálogo (só metade fica acima do horizonte)
  })

  it('escapa & nos nomes (XML válido)', () => {
    expect(base.svg).toContain('A &amp; B')
    expect(base.svg).not.toMatch(/A & B/)
  })

  it('destaca a constelação do signo com rótulo PT', () => {
    expect(base.svg).toContain('>Leão<')
  })

  it('LST coerente com a referência', () => {
    expect(base.lstDeg).toBeCloseTo(142.49, 1)
  })

  it("transparent='full' não pinta página nem disco", () => {
    const t = renderSkySvg({ ...SP, signoConstelacao: con.id }, { transparent: 'full' })
    expect(t.svg).not.toContain('fill="url(#page)"')
    expect(t.svg).not.toContain('fill="url(#sky)"')
  })

  it("transparent='page' mantém o disco, remove a página", () => {
    const t = renderSkySvg({ ...SP, signoConstelacao: con.id }, { transparent: 'page' })
    expect(t.svg).not.toContain('fill="url(#page)"')
    expect(t.svg).toContain('fill="url(#sky)"')
  })

  it('showText=false omite o bloco de marca', () => {
    const t = renderSkySvg({ ...SP, nomes: 'A & B' }, { showText: false })
    expect(t.svg).not.toContain('ESPAÇO AMORI')
  })
})

describe('renderSkySvg — modo impressão', () => {
  const con = signoToConstelacao('leão')!
  const r = renderSkySvg(
    { ...SP, nomes: 'A & B', cidade: 'São Paulo', signoConstelacao: con.id, signoLabel: con.label },
    { theme: 'noite', print: true, aspect: PRINT_FORMATS.a4.aspect, showText: true, fontFamily: 'Cardo' }
  )

  it('usa fundo sólido (sem gradiente radial) p/ sobreviver ao PDF', () => {
    expect(r.svg).not.toContain('radialGradient id="sky"')
    expect(r.svg).not.toContain('radialGradient id="page"')
    expect(r.svg).not.toContain('url(#sky)')
    expect(r.svg).not.toContain('url(#page)')
    expect(r.svg).not.toContain('url(#glow)') // glow off no print
  })

  it('aplica a fonte embutida na raiz', () => {
    expect(r.svg).toContain('font-family="Cardo"')
  })

  it('inclui a linha de coordenadas', () => {
    expect(r.svg).toMatch(/° S/)
    expect(r.svg).toMatch(/° O/)
  })

  it('dimensões respeitam o aspect do formato', () => {
    expect(r.height / r.width).toBeCloseTo(PRINT_FORMATS.a4.aspect, 2)
  })
})

describe('renderConnectionSky (Conexão Celestial — 2 discos de céu real)', () => {
  it('gera SVG com os 2 discos + rótulos dos signos', () => {
    const svg = renderConnectionSky({ id: 'Leo', label: 'Leão' }, { id: 'Sco', label: 'Escorpião' })!
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg).toContain('>Leão<')
    expect(svg).toContain('>Escorpião<')
    expect(svg).toContain('CONEXÃO CELESTIAL')
  })
  it('retorna null p/ signo desconhecido', () => {
    expect(renderConnectionSky({ id: 'Xxx', label: 'x' }, { id: 'Leo', label: 'Leão' })).toBeNull()
  })
  it('aplica cores por pessoa (corA/corB)', () => {
    const svg = renderConnectionSky(
      { id: 'Leo', label: 'Leão' },
      { id: 'Sco', label: 'Escorpião' },
      { corA: '#123456', corB: '#abcdef' }
    )!
    expect(svg).toContain('#123456')
    expect(svg).toContain('#abcdef')
  })
})

describe('printFormats', () => {
  it('isPrintFormat valida entradas', () => {
    expect(isPrintFormat('a4')).toBe(true)
    expect(isPrintFormat('quadrado')).toBe(true)
    expect(isPrintFormat('xx')).toBe(false)
    expect(isPrintFormat(null)).toBe(false)
  })
  it('retratos têm aspect > 1; quadrado = 1', () => {
    for (const k of ['a4', 'a3', 'poster'] as const) expect(PRINT_FORMATS[k].aspect).toBeGreaterThan(1)
    expect(PRINT_FORMATS.quadrado.aspect).toBe(1)
  })
})
