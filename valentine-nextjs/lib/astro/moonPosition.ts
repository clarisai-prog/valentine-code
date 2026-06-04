/**
 * Posição da Lua (RA/Dec) — série lunar truncada (Meeus, Astronomical Algorithms cap. 47),
 * com os maiores termos periódicos. Precisão ~±0.3° — mais que suficiente p/ posicionar a
 * lua num mapa decorativo. Entrada: Julian Date (UTC).
 */
const rad = (d: number): number => (d * Math.PI) / 180
const deg = (r: number): number => (r * 180) / Math.PI
const norm360 = (x: number): number => ((x % 360) + 360) % 360

export interface Equatorial {
  /** ascensão reta em graus (0–360) */
  ra: number
  /** declinação em graus */
  dec: number
}

export function moonPosition(jd: number): Equatorial {
  const T = (jd - 2451545) / 36525

  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + (T * T * T) / 538841 - (T ** 4) / 65194000
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + (T * T * T) / 545868 - (T ** 4) / 113065000
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + (T * T * T) / 24490000
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + (T * T * T) / 69699 - (T ** 4) / 14712000
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T - (T * T * T) / 3526000 + (T ** 4) / 863310000
  const E = 1 - 0.002516 * T - 0.0000074 * T * T

  const d = rad(norm360(D))
  const m = rad(norm360(M))
  const mp = rad(norm360(Mp))
  const f = rad(norm360(F))

  // Σl (longitude), em 1e-6 graus — termos principais da tabela 47.A
  // [coef, D, M, Mp, F]; termos com M multiplicados por E (excentricidade)
  const lTerms: [number, number, number, number, number][] = [
    [6288774, 0, 0, 1, 0],
    [1274027, 2, 0, -1, 0],
    [658314, 2, 0, 0, 0],
    [213618, 0, 0, 2, 0],
    [-185116, 0, 1, 0, 0],
    [-114332, 0, 0, 0, 2],
    [58793, 2, 0, -2, 0],
    [57066, 2, -1, -1, 0],
    [53322, 2, 0, 1, 0],
    [45758, 2, -1, 0, 0],
    [-40923, 0, 1, -1, 0],
    [-34720, 1, 0, 0, 0],
    [-30383, 0, 1, 1, 0],
    [15327, 2, 0, 0, -2],
    [-12528, 0, 0, 1, 2],
    [10980, 0, 0, 1, -2],
    [10675, 4, 0, -1, 0],
    [10034, 0, 0, 3, 0],
    [8548, 4, 0, -2, 0],
  ]
  // Σb (latitude), em 1e-6 graus — termos principais da tabela 47.B
  const bTerms: [number, number, number, number, number][] = [
    [5128122, 0, 0, 0, 1],
    [280602, 0, 0, 1, 1],
    [277693, 0, 0, 1, -1],
    [173237, 2, 0, 0, -1],
    [55413, 2, 0, -1, 1],
    [46271, 2, 0, -1, -1],
    [32573, 2, 0, 0, 1],
    [17198, 0, 0, 2, 1],
    [9266, 2, 0, 1, -1],
    [8822, 0, 0, 2, -1],
    [8216, 2, -1, 0, -1],
    [4324, 2, 0, -2, -1],
  ]

  let sumL = 0
  for (const [c, cd, cm, cmp, cf] of lTerms) {
    const arg = cd * d + cm * m + cmp * mp + cf * f
    const ecc = cm !== 0 ? E ** Math.abs(cm) : 1
    sumL += c * ecc * Math.sin(arg)
  }
  let sumB = 0
  for (const [c, cd, cm, cmp, cf] of bTerms) {
    const arg = cd * d + cm * m + cmp * mp + cf * f
    const ecc = cm !== 0 ? E ** Math.abs(cm) : 1
    sumB += c * ecc * Math.sin(arg)
  }

  const lambda = rad(norm360(Lp + sumL / 1e6))
  const beta = rad(sumB / 1e6)
  const eps = rad(23.4392911 - 0.0130042 * T)

  const ra = Math.atan2(Math.sin(lambda) * Math.cos(eps) - Math.tan(beta) * Math.sin(eps), Math.cos(lambda))
  const sinDec = Math.sin(beta) * Math.cos(eps) + Math.cos(beta) * Math.sin(eps) * Math.sin(lambda)
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)))
  return { ra: norm360(deg(ra)), dec: deg(dec) }
}
