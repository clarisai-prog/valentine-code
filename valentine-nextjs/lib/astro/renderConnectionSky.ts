/**
 * Conexão Celestial v2 — DOIS discos de céu REAL, um por signo, encostados no
 * centro, com o MESMO acabamento do mapa digital (renderSkySvg): estrelas com tom
 * B-V + glow, fundo navy em gradiente, aro dourado. Inclui a Via Láctea real
 * (ofrohn). A constelação do signo é marcada sutilmente. SERVER-ONLY.
 */
import starsJson from './data/stars.8.json'
import mwJson from './data/mw.json'
import zodiac from './data/zodiac.lines.json'
import { SKY_THEMES, milkyColor, type SkyThemeName, type SkyTheme } from './skyTheme'
import { GLOW_DEF, starColorBV, starOpacity, starRadius } from './starStyle'

interface StarFeature {
  properties: { mag: number; bv?: string }
  geometry: { coordinates: [number, number] }
}
const STARS = (starsJson as unknown as { features: StarFeature[] }).features
const MW = (mwJson as unknown as { features: { id: string; geometry: { coordinates: number[][][][] } }[] }).features
const ZODIAC = zodiac as unknown as Record<string, number[][][]>

const rad = (d: number): number => (d * Math.PI) / 180
const esc = (s: string): string => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export interface ConnectionSkyOptions {
  theme?: SkyThemeName
  colors?: Partial<SkyTheme>
  /** raio angular (graus) do campo visível em cada disco (zoom) */
  fovDeg?: number
  /** teto de magnitude (densidade). Default 6.5. */
  magLimit?: number
  /** cor da constelação do criador (disco A). Default theme.accent. */
  corA?: string
  /** cor da constelação do destinatário (disco B). Default theme.accent. */
  corB?: string
  /** false = opaco · 'page' = sem a caixa (discos ficam) · 'full' = discos transparentes também */
  transparent?: false | 'page' | 'full'
}

// Centro da constelação via média vetorial (evita wrap em RA).
function centroid(lines: number[][][]): { ra: number; dec: number } {
  let sx = 0
  let sy = 0
  let sd = 0
  let n = 0
  for (const line of lines)
    for (const [ra, dec] of line) {
      sx += Math.cos(rad(ra))
      sy += Math.sin(rad(ra))
      sd += dec
      n++
    }
  return { ra: ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360, dec: sd / n }
}

// Projeção estereográfica centrada em (ra0,dec0).
function makeProjection(ra0: number, dec0: number, scale: number, cx: number, cy: number) {
  const r0 = rad(ra0)
  const d0 = rad(dec0)
  return (ra: number, dec: number): { x: number; y: number; cosc: number } | null => {
    const r = rad(ra)
    const d = rad(dec)
    const cosc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(r - r0)
    if (cosc < 0.05) return null
    const k = (scale * 2) / (1 + cosc)
    const xm = k * Math.cos(d) * Math.sin(r - r0)
    const ym = k * (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(r - r0))
    return { x: cx - xm, y: cy - ym, cosc } // RA p/ esquerda; norte p/ cima
  }
}

interface Disc {
  cx: number
  cy: number
  R: number
  ra0: number
  dec0: number
  scale: number
  clipId: string
}

function drawDisc(disc: Disc, signId: string, label: string, t: SkyTheme, magLimit: number, accent: string, transp: false | 'page' | 'full'): string {
  const { cx, cy, R, ra0, dec0, scale, clipId } = disc
  const proj = makeProjection(ra0, dec0, scale, cx, cy)
  const inDisc = (x: number, y: number): boolean => (x - cx) ** 2 + (y - cy) ** 2 <= R * R
  const mw = milkyColor(t)
  const out: string[] = []

  out.push(`<clipPath id="${clipId}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`)
  if (transp !== 'full') out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#disc)"/>`)
  out.push(`<g clip-path="url(#${clipId})">`)

  // Via Láctea (contornos ol1..ol5, opacidade crescente)
  MW.forEach((feat, idx) => {
    const op = (0.05 + idx * 0.04).toFixed(3)
    const paths: string[] = []
    for (const poly of feat.geometry.coordinates)
      for (const ring of poly) {
        let d = ''
        let ok = true
        for (const [ra, dec] of ring) {
          const p = proj(ra, dec)
          if (!p || p.cosc < 0.2) {
            ok = false
            break
          }
          d += (d ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' '
        }
        if (ok && d) paths.push(d + 'Z')
      }
    if (paths.length) out.push(`<path d="${paths.join(' ')}" fill="rgba(${mw},${op})"/>`)
  })

  // estrelas reais (mesmo acabamento do mapa digital)
  for (const s of STARS) {
    if (s.properties.mag > magLimit) continue
    const [ra, dec] = s.geometry.coordinates
    const p = proj(ra, dec)
    if (!p || !inDisc(p.x, p.y)) continue
    const mag = s.properties.mag
    const rr = starRadius(mag)
    const col = t.starInk ?? starColorBV(s.properties.bv)
    if (t.glow && mag < 1.6)
      out.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(rr * 3.2).toFixed(1)}" fill="url(#glow)" opacity="0.5"/>`)
    out.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${rr.toFixed(2)}" fill="${col}" opacity="${starOpacity(mag).toFixed(2)}"/>`)
  }

  // constelação do signo (sutil) + estrelas-vértice douradas
  const lines = ZODIAC[signId]
  if (lines)
    for (const line of lines) {
      let d = ''
      for (const [ra, dec] of line) {
        const p = proj(ra, dec)
        if (!p) {
          d = ''
          break
        }
        d += (d ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' '
      }
      if (d) out.push(`<path d="${d}" fill="none" stroke="${accent}" stroke-width="1.1" stroke-opacity="0.8" stroke-linecap="round" stroke-linejoin="round"/>`)
    }
  out.push('</g>')

  // aro (duplo, como o mapa digital) + rótulo
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.ring}" stroke-width="1.4" stroke-opacity="0.55"/>`)
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R + 9}" fill="none" stroke="${t.ring}" stroke-width="0.6" stroke-opacity="0.3"/>`)
  out.push(`<text x="${cx}" y="${cy + R + 46}" fill="${accent}" font-size="24" text-anchor="middle" letter-spacing="2" font-style="italic">${esc(label)}</text>`)
  return out.join('')
}

/** Gera o SVG da Conexão Celestial v2. `null` se algum signo for desconhecido. */
export function renderConnectionSky(
  signA: { id: string; label: string },
  signB: { id: string; label: string },
  options: ConnectionSkyOptions = {}
): string | null {
  if (!ZODIAC[signA.id] || !ZODIAC[signB.id]) return null
  const theme = { ...SKY_THEMES[options.theme ?? 'noite'], ...options.colors }
  const fov = options.fovDeg ?? 46
  const magLimit = options.magLimit ?? 6.5
  const transp = options.transparent ?? false

  const R = 320
  const margin = 70
  const cy = margin + R
  const W = margin * 2 + 4 * R
  const H = cy + R + 130
  const scale = R / (2 * Math.tan(rad(fov) / 2))

  const cenA = centroid(ZODIAC[signA.id])
  const cenB = centroid(ZODIAC[signB.id])
  const discA: Disc = { cx: margin + R, cy, R, ra0: cenA.ra, dec0: cenA.dec, scale, clipId: 'dA' }
  const discB: Disc = { cx: margin + 3 * R, cy, R, ra0: cenB.ra, dec0: cenB.dec, scale, clipId: 'dB' }

  const pageStops = theme.page
  const out: string[] = []
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Georgia, 'Times New Roman', serif">`)
  out.push('<defs>')
  out.push(`<radialGradient id="page" cx="50%" cy="42%" r="75%">${pageStops.map((c, i) => `<stop offset="${Math.round((i / (pageStops.length - 1)) * 100)}%" stop-color="${c}"/>`).join('')}</radialGradient>`)
  out.push(`<radialGradient id="disc" cx="50%" cy="50%" r="50%">${theme.disk.map((c, i) => `<stop offset="${Math.round((i / (theme.disk.length - 1)) * 100)}%" stop-color="${c}"/>`).join('')}</radialGradient>`)
  if (theme.glow) out.push(GLOW_DEF)
  out.push('</defs>')
  if (transp === false) out.push(`<rect width="${W}" height="${H}" fill="url(#page)"/>`)
  out.push(drawDisc(discA, signA.id, signA.label, theme, magLimit, options.corA ?? theme.accent, transp))
  out.push(drawDisc(discB, signB.id, signB.label, theme, magLimit, options.corB ?? theme.accent, transp))
  out.push(`<text x="${W / 2}" y="${H - 50}" fill="${theme.name}" font-size="22" text-anchor="middle" letter-spacing="5">CONEXÃO CELESTIAL</text>`)
  out.push(`<text x="${W / 2}" y="${H - 22}" fill="${theme.sub}" font-size="15" text-anchor="middle" font-style="italic">Dois caminhos cruzados sob o mesmo céu</text>`)
  out.push('</svg>')
  return out.join('\n')
}
