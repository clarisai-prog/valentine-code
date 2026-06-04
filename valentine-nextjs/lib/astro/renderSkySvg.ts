/**
 * Renderizador do céu em SVG — server-side, sem DOM, sem AstronomyAPI.
 * Fonte única usada tanto no digital (TelaCeuEstelar) quanto na impressão (export).
 *
 * Catálogo: ofrohn/d3-celestial (BSD) — ver lib/astro/data/LICENSE.md.
 *
 * Espaço de design fixo (largura 1000) + viewBox: o tamanho real (300dpi p/ impressão)
 * é aplicado pelo conversor (resvg/pdfkit), então nada precisa reescalar fontes.
 * Modo impressão usa FUNDOS SÓLIDOS (gradiente radial não sobrevive ao svg-to-pdfkit — POC).
 */
import starsJson from './data/stars.8.json'
import linesJson from './data/constellations.lines.json'
import mwJson from './data/mw.json'
import {
  equatorialToHorizontal,
  localSiderealTimeDeg,
  localToJulianDate,
  projectStereographic,
} from './projection'
import { moonPhase, moonSvg, type MoonInfo } from './moonPhase'
import { moonPosition } from './moonPosition'
import { SKY_THEMES, milkyColor, type SkyThemeName } from './skyTheme'
import { GLOW_DEF, starColorBV, starOpacity, starRadius } from './starStyle'

interface StarFeature {
  properties: { mag: number; bv?: string }
  geometry: { coordinates: [number, number] }
}
interface LineFeature {
  id: string
  geometry: { coordinates: [number, number][][] }
}

const STARS = (starsJson as unknown as { features: StarFeature[] }).features
const LINES = (linesJson as unknown as { features: LineFeature[] }).features
const MW = (mwJson as unknown as { features: { geometry: { coordinates: number[][][][] } }[] }).features

const DESIGN_W = 1000

export interface SkyRenderInput {
  /** marco_zero_data: 'YYYY-MM-DD' (ou ISO) */
  dateISO: string
  lat: number
  lon: number
  /** hora local do evento (default meia-noite) */
  hourLocal?: number
  /** nomes do casal (bloco de marca) */
  nomes?: string
  /** cidade do encontro (subtítulo) */
  cidade?: string
  /** id IAU da constelação do signo a destacar (ex.: 'Leo') */
  signoConstelacao?: string | null
  /** rótulo em PT da constelação (ex.: 'Leão') */
  signoLabel?: string | null
}

export interface SkyRenderOptions {
  theme?: SkyThemeName
  /** false = opaco · 'page' = só margem transparente · 'full' = tudo transparente */
  transparent?: false | 'page' | 'full'
  /** mostra bloco de marca (nomes/data/coords/wordmark) */
  showText?: boolean
  /** modo impressão: fundos sólidos + layout que preenche o formato + coords */
  print?: boolean
  /** razão altura/largura do formato (só impressão; ex.: A4 = 297/210 ≈ 1.414) */
  aspect?: number
  /** família de fonte na raiz (impressão usa a fonte embutida, ex.: 'Cardo') */
  fontFamily?: string
  /** teto de magnitude (densidade do céu). Default 6.5 (céu a olho nu, leve). */
  magLimit?: number
  /** grade de coordenadas RA/Dec faint. Default = print (on na impressão, off no digital). */
  graticule?: boolean
}

export interface SkyRenderResult {
  svg: string
  starsVisible: number
  lstDeg: number
  moon: MoonInfo
  /** dimensões do espaço de design (viewBox) */
  width: number
  height: number
}

const esc = (s: string): string =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function radialGradient(id: string, stops: string[], cy: string, r: string): string {
  const inner = stops
    .map((c, i) => `<stop offset="${Math.round((i / (stops.length - 1)) * 100)}%" stop-color="${c}"/>`)
    .join('')
  return `<radialGradient id="${id}" cx="50%" cy="${cy}" r="${r}">${inner}</radialGradient>`
}

const fmtCoord = (v: number, pos: string, neg: string): string =>
  `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`

export function renderSkySvg(input: SkyRenderInput, options: SkyRenderOptions = {}): SkyRenderResult {
  const theme = SKY_THEMES[options.theme ?? 'noite']
  const transp = options.transparent ?? false
  const showText = options.showText ?? true
  const print = options.print ?? false
  const magLimit = options.magLimit ?? 6.5 // densidade do céu (stars.8 vai até ~8.5)
  const glow = theme.glow && !print // gradiente radial não vai p/ PDF; off na impressão
  const W = DESIGN_W
  const cx = W / 2

  // ── layout ────────────────────────────────────────────────────────────────
  let H: number
  let R: number
  let cy: number
  let moonR: number
  let moonY: number
  let moonCaptionY: number
  let brandTop: number
  const brandH = print ? 106 : 92

  if (print) {
    const aspect = options.aspect ?? 1.414
    H = Math.round(W * aspect)
    const margin = Math.round(W * 0.07)
    moonR = Math.round(W * 0.028)
    brandTop = H - margin - brandH // nomes na primeira linha do bloco
    moonCaptionY = brandTop - 34
    moonY = moonCaptionY - moonR - 28
    const moonTop = moonY - moonR
    R = Math.min(Math.round((W - 2 * margin) / 2), Math.floor((moonTop - 30 - margin) / 2))
    cy = margin + R
  } else {
    const pad = Math.round(W * 0.04)
    R = Math.round(W * 0.43)
    cy = R + pad
    moonR = Math.round(W * 0.034)
    moonY = cy + R + Math.round(W * 0.09)
    moonCaptionY = moonY + moonR + 26
    brandTop = moonCaptionY + 48
    H = (showText ? brandTop + brandH : moonCaptionY) + pad
  }

  const jd = localToJulianDate(input.dateISO, input.lon, input.hourLocal ?? 0)
  const lst = localSiderealTimeDeg(jd, input.lon)
  const rootFont = options.fontFamily ?? (print ? 'Cardo, serif' : "Georgia, 'Times New Roman', serif")

  const out: string[] = []
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${rootFont}">`)

  // defs (gradientes só fora da impressão)
  out.push('<defs>')
  if (!print && transp !== 'page' && transp !== 'full') out.push(radialGradient('page', theme.page, '38%', '80%'))
  if (!print && transp !== 'full') out.push(radialGradient('sky', theme.disk, '50%', '50%'))
  if (glow) out.push(GLOW_DEF)
  out.push(`<clipPath id="disc"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>`)

  // fundos
  const pageSolid = theme.page[theme.page.length - 1]
  const diskSolid = theme.disk[Math.floor(theme.disk.length / 2)]
  if (transp !== 'page' && transp !== 'full')
    out.push(`<rect width="${W}" height="${H}" fill="${print ? pageSolid : 'url(#page)'}"/>`)
  if (transp !== 'full')
    out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${print ? diskSolid : 'url(#sky)'}"/>`)

  out.push('<g clip-path="url(#disc)">')

  // helper: (ra,dec) → ponto na tela + altitude
  const sky = (ra: number, dec: number): { x: number; y: number; alt: number } => {
    const { alt, az } = equatorialToHorizontal(ra, dec, lst, input.lat)
    const p = projectStereographic(alt, az, R)
    return { x: cx + p.x, y: cy + p.y, alt }
  }

  // Via Láctea (haze) — polígonos totalmente acima do horizonte (ofrohn mw.json)
  const mwRgb = milkyColor(theme)
  MW.forEach((feat, idx) => {
    const op = (0.05 + idx * 0.035).toFixed(3)
    const paths: string[] = []
    for (const poly of feat.geometry.coordinates)
      for (const ring of poly) {
        let d = ''
        let ok = true
        for (const [ra, dec] of ring) {
          const p = sky(ra, dec)
          if (p.alt <= 0) {
            ok = false
            break
          }
          d += (d ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' '
        }
        if (ok && d) paths.push(d + 'Z')
      }
    if (paths.length) out.push(`<path d="${paths.join(' ')}" fill="rgba(${mwRgb},${op})"/>`)
  })

  // Graticule (grade RA/Dec faint) — default on no print, off no digital
  if (options.graticule ?? print) {
    const segs: string[] = []
    const addCurve = (pts: { x: number; y: number; alt: number }[]): void => {
      let d = ''
      for (const p of pts) {
        if (p.alt <= 0) {
          if (d) segs.push(d)
          d = ''
          continue
        }
        d += (d ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' '
      }
      if (d) segs.push(d)
    }
    for (let ra = 0; ra < 360; ra += 30) {
      const pts = []
      for (let dec = -80; dec <= 80; dec += 4) pts.push(sky(ra, dec))
      addCurve(pts)
    }
    for (let dec = -60; dec <= 60; dec += 30) {
      const pts = []
      for (let ra = 0; ra <= 360; ra += 4) pts.push(sky(ra, dec))
      addCurve(pts)
    }
    if (segs.length)
      out.push(`<path d="${segs.join('')}" fill="none" stroke="${theme.ring}" stroke-width="0.5" stroke-opacity="0.12"/>`)
  }

  const drawLines = (feat: LineFeature, color: string, width: number, op: number): void => {
    const segs: string[] = []
    for (const line of feat.geometry.coordinates) {
      let d = ''
      let started = false
      for (const [ra, dec] of line) {
        const { alt, az } = equatorialToHorizontal(ra, dec, lst, input.lat)
        if (alt <= 2) {
          started = false
          continue
        }
        const { x, y } = projectStereographic(alt, az, R)
        d += (started ? 'L' : 'M') + (cx + x).toFixed(1) + ' ' + (cy + y).toFixed(1) + ' '
        started = true
      }
      if (d) segs.push(d)
    }
    if (segs.length)
      out.push(`<path d="${segs.join('')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`)
  }

  for (const feat of LINES) {
    if (feat.id === input.signoConstelacao) continue
    drawLines(feat, theme.line, 0.8, 1)
  }

  let starsVisible = 0
  for (const s of STARS) {
    if (s.properties.mag > magLimit) continue
    const [ra, dec] = s.geometry.coordinates
    const { alt, az } = equatorialToHorizontal(ra, dec, lst, input.lat)
    if (alt <= 0) continue
    starsVisible++
    const { x, y } = projectStereographic(alt, az, R)
    const px = (cx + x).toFixed(1)
    const py = (cy + y).toFixed(1)
    const mag = s.properties.mag
    const rr = starRadius(mag)
    const col = theme.starInk ?? starColorBV(s.properties.bv)
    if (glow && mag < 1.6)
      out.push(`<circle cx="${px}" cy="${py}" r="${(rr * 3.2).toFixed(1)}" fill="url(#glow)" opacity="0.5"/>`)
    out.push(`<circle cx="${px}" cy="${py}" r="${rr.toFixed(2)}" fill="${col}" opacity="${starOpacity(mag).toFixed(2)}"/>`)
  }

  let centroid: { x: number; y: number } | null = null
  if (input.signoConstelacao) {
    const tf = LINES.find((f) => f.id === input.signoConstelacao)
    if (tf) {
      drawLines(tf, theme.accent, 2.0, 0.92)
      let sx = 0
      let sy = 0
      let n = 0
      for (const line of tf.geometry.coordinates)
        for (const [ra, dec] of line) {
          const { alt, az } = equatorialToHorizontal(ra, dec, lst, input.lat)
          if (alt <= 2) continue
          const { x, y } = projectStereographic(alt, az, R)
          sx += cx + x
          sy += cy + y
          n++
        }
      if (n) centroid = { x: sx / n, y: sy / n }
    }
  }

  // Lua na posição REAL do céu (se acima do horizonte) — dentro do disco
  const mp = moonPhase(input.dateISO, input.lon)
  const moonEq = moonPosition(jd)
  const moonHz = equatorialToHorizontal(moonEq.ra, moonEq.dec, lst, input.lat)
  const moonColors = { lit: theme.moonLit, dark: theme.moonDark, ring: theme.ring }
  if (moonHz.alt > 0) {
    const mpos = projectStereographic(moonHz.alt, moonHz.az, R)
    out.push(moonSvg(cx + mpos.x, cy + mpos.y, Math.round(W * 0.016), mp.phase, moonColors))
  }
  out.push('</g>')

  // anel do horizonte + cardeais
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${theme.ring}" stroke-width="1.4" stroke-opacity="0.55"/>`)
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R + 9}" fill="none" stroke="${theme.ring}" stroke-width="0.6" stroke-opacity="0.3"/>`)
  for (const [t, x, y] of [
    ['N', cx, cy - R - 22],
    ['L', cx - R - 22, cy + 5],
    ['S', cx, cy + R + 32],
    ['O', cx + R + 22, cy + 5],
  ] as [string, number, number][])
    out.push(`<text x="${x}" y="${y}" fill="${theme.ring}" font-size="22" text-anchor="middle" letter-spacing="2">${t}</text>`)
  if (centroid && input.signoLabel)
    out.push(`<text x="${centroid.x.toFixed(0)}" y="${(centroid.y - 14).toFixed(0)}" fill="${theme.accent}" font-size="18" text-anchor="middle" font-style="italic" opacity="0.95">${esc(input.signoLabel)}</text>`)

  // lua embaixo só quando ABAIXO do horizonte (senão já está no céu); legenda sempre
  if (moonHz.alt <= 0) out.push(moonSvg(cx, moonY, moonR, mp.phase, moonColors))
  out.push(`<text x="${cx}" y="${moonCaptionY}" fill="${theme.name}" opacity="0.8" font-size="15" text-anchor="middle" font-style="italic">${mp.nome} · ${Math.round(mp.illum * 100)}% iluminada${moonHz.alt <= 0 ? ' · abaixo do horizonte' : ''}</text>`)

  // bloco de marca
  if (showText) {
    const dataFmt = new Date(input.dateISO.split('T')[0] + 'T00:00:00').toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
    if (input.nomes)
      out.push(`<text x="${cx}" y="${brandTop}" fill="${theme.name}" font-size="40" text-anchor="middle" letter-spacing="1">${esc(input.nomes)}</text>`)
    out.push(`<text x="${cx}" y="${brandTop + 34}" fill="${theme.sub}" font-size="19" text-anchor="middle" font-style="italic">O céu de ${esc(input.cidade ?? '')} em ${dataFmt}</text>`)
    if (print)
      out.push(`<text x="${cx}" y="${brandTop + 58}" fill="${theme.sub}" opacity="0.85" font-size="13" text-anchor="middle" letter-spacing="1">${fmtCoord(input.lat, 'N', 'S')}   ·   ${fmtCoord(input.lon, 'L', 'O')}</text>`)
    const hrY = brandTop + (print ? 78 : 60)
    out.push(`<line x1="${cx - 120}" y1="${hrY}" x2="${cx + 120}" y2="${hrY}" stroke="${theme.ring}" stroke-width="1" stroke-opacity="0.5"/>`)
    out.push(`<text x="${cx}" y="${brandTop + (print ? 102 : 92)}" fill="${theme.mark}" font-size="16" text-anchor="middle" letter-spacing="4">ESPAÇO AMORI</text>`)
  }

  out.push('</svg>')
  return { svg: out.join('\n'), starsVisible, lstDeg: lst, moon: mp, width: W, height: H }
}
