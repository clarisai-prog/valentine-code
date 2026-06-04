/**
 * Estilo de estrela compartilhado entre o mapa digital (renderSkySvg) e a
 * Conexão Celestial (renderConnectionSky) — fonte única do "acabamento".
 */

/** Cor da estrela pelo índice B-V (azul quente→frio). */
export function starColorBV(bv?: string): string {
  const v = parseFloat(bv ?? '')
  if (isNaN(v)) return '#fbfdff'
  if (v < 0.0) return '#bcd0ff'
  if (v < 0.3) return '#eef3ff'
  if (v < 0.6) return '#fff6ea'
  if (v < 1.0) return '#ffe9c6'
  return '#ffd09c'
}

export const starRadius = (mag: number): number => Math.max(0.28, (6.3 - mag) * 0.42)
export const starOpacity = (mag: number): number => Math.max(0.35, Math.min(1, (6.6 - mag) / 6.0))

/** Def do halo branco das estrelas brilhantes (usar dentro de <defs>). */
export const GLOW_DEF =
  '<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="0.9"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>'
