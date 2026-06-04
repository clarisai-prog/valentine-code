/**
 * Fase da lua via mês synódico simples + desenho vetorial — zero AstronomyAPI.
 * Validado: 2022-02-14 → "Crescente gibosa 94%" (bate com o "Waxing Gibbous"
 * da AstronomyAPI; lua cheia foi 16/02/2022).
 */

const SYNODIC = 29.53058867
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) // 2000-01-06 18:14 UTC

export interface MoonInfo {
  /** 0=nova, 0.5=cheia, 1=nova */
  phase: number
  /** fração iluminada 0..1 */
  illum: number
  /** nome em português */
  nome: string
}

function nomeFase(phase: number): string {
  if (phase < 0.03 || phase > 0.97) return 'Nova'
  if (phase < 0.22) return 'Crescente côncava'
  if (phase < 0.28) return 'Quarto crescente'
  if (phase < 0.47) return 'Crescente gibosa'
  if (phase < 0.53) return 'Cheia'
  if (phase < 0.72) return 'Minguante gibosa'
  if (phase < 0.78) return 'Quarto minguante'
  return 'Minguante côncava'
}

export function moonPhase(dateISO: string, lonDeg: number): MoonInfo {
  const tzOffsetH = Math.round(lonDeg / 15)
  const [y, m, d] = dateISO.split('T')[0].split('-').map(Number)
  const t = Date.UTC(y, m - 1, d, 0 - tzOffsetH)
  const phase = ((((t - KNOWN_NEW_MOON) / 86400000) % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC
  const illum = (1 - Math.cos(2 * Math.PI * phase)) / 2
  return { phase, illum, nome: nomeFase(phase) }
}

export interface MoonColors {
  lit: string
  dark: string
  ring: string
}

/** Desenho vetorial da lua: limbo iluminado (semicírculo) + terminador (semi-elipse). */
export function moonSvg(cx: number, cy: number, r: number, phase: number, c: MoonColors): string {
  const cosT = Math.cos(2 * Math.PI * phase) // 1=nova, -1=cheia
  const rx = (Math.abs(cosT) * r).toFixed(2)
  const sweepLimb = phase < 0.5 ? 1 : 0 // crescente → lado direito iluminado
  const sweepTerm = cosT > 0 ? sweepLimb : sweepLimb ^ 1 // crescente vs gibosa
  const top = (cy - r).toFixed(2)
  const bot = (cy + r).toFixed(2)
  return (
    `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.dark}" stroke="${c.ring}" stroke-width="0.8" stroke-opacity="0.5"/>` +
    `<path d="M ${cx} ${top} A ${r} ${r} 0 0 ${sweepLimb} ${cx} ${bot} A ${rx} ${r} 0 0 ${sweepTerm} ${cx} ${top} Z" fill="${c.lit}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.ring}" stroke-width="0.8" stroke-opacity="0.5"/></g>`
  )
}
