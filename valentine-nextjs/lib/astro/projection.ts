/**
 * Projeção do céu — fórmulas validadas contra a verdade-base da AstronomyAPI
 * (`/bodies/positions`, 11 corpos, São Paulo, 2022-02-14): maxΔ = 0.46°.
 *
 * Convenções: RA/Dec em GRAUS (formato ofrohn/d3-celestial). Longitude leste positiva.
 */

export const DEG = Math.PI / 180
export const toRad = (d: number): number => d * DEG
export const toDeg = (r: number): number => r / DEG
export const norm360 = (x: number): number => ((x % 360) + 360) % 360
/** Limita a [-1,1] — protege asin/acos de NaN por arredondamento/divisão por ~0. */
const clamp1 = (x: number): number => (x > 1 ? 1 : x < -1 ? -1 : x)

/**
 * A data do evento é LOCAL do observador → converte local→UTC antes do JD.
 * Sem isso o céu sai rotacionado. Offset ≈ round(lon/15)h (TZ aproximada pela longitude).
 * @param dateISO  'YYYY-MM-DD' (ou ISO com hora — a parte de data é o que importa)
 * @param lonDeg   longitude (leste +)
 * @param hourLocal hora local do evento (default meia-noite, alinhado à spec)
 */
export function localToJulianDate(dateISO: string, lonDeg: number, hourLocal = 0): number {
  const tzOffsetH = Math.round(lonDeg / 15)
  const [y, m, d] = dateISO.split('T')[0].split('-').map(Number)
  const ms = Date.UTC(y, m - 1, d, hourLocal - tzOffsetH, 0, 0)
  return ms / 86400000 + 2440587.5
}

/** Greenwich Mean Sidereal Time em graus (IAU 1982). */
export function gmstDeg(jd: number): number {
  const T = (jd - 2451545) / 36525
  return norm360(
    280.46061837 +
      360.98564736629 * (jd - 2451545) +
      0.000387933 * T * T -
      (T * T * T) / 38710000
  )
}

/** Local Sidereal Time em graus. */
export function localSiderealTimeDeg(jd: number, lonDeg: number): number {
  return norm360(gmstDeg(jd) + lonDeg)
}

export interface Horizontal {
  /** altitude em graus (>0 = acima do horizonte) */
  alt: number
  /** azimute em graus (0=N, 90=L, 180=S, 270=O) */
  az: number
}

/** Equatorial (RA/Dec em graus) → horizontal (alt/az em graus). */
export function equatorialToHorizontal(
  raDeg: number,
  decDeg: number,
  lstDeg: number,
  latDeg: number
): Horizontal {
  const ha = toRad(norm360(lstDeg - raDeg))
  const dec = toRad(decDeg)
  const lat = toRad(latDeg)
  const alt = Math.asin(clamp1(Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha)))
  const denom = Math.cos(lat) * Math.cos(alt)
  let az = denom === 0 ? 0 : toDeg(Math.acos(clamp1((Math.sin(dec) - Math.sin(lat) * Math.sin(alt)) / denom)))
  if (Math.sin(ha) > 0) az = 360 - az
  return { alt: toDeg(alt), az }
}

export interface Point2D {
  x: number
  y: number
}

/**
 * Projeção azimutal equidistante centrada no zênite, vista "olhando para cima":
 * Norte no topo, Leste à esquerda. r ∝ distância ao zênite (90-alt).
 * Retorna offset relativo ao centro do disco (somar cx/cy).
 */
export function projectAzimuthal(alt: number, az: number, radius: number): Point2D {
  const r = (radius * (90 - alt)) / 90
  const a = toRad(az)
  return { x: -r * Math.sin(a), y: -r * Math.cos(a) }
}

/**
 * Projeção estereográfica centrada no zênite ("look planetário" do d3-celestial/MDMC):
 * zênite→centro, horizonte→borda. r = radius·tan(z/2), z = distância zenital (90-alt);
 * no horizonte z=90 → tan(45°)=1 → r=radius. Mesma orientação (N topo, L esquerda).
 */
export function projectStereographic(alt: number, az: number, radius: number): Point2D {
  const r = radius * Math.tan(toRad(90 - alt) / 2)
  const a = toRad(az)
  return { x: -r * Math.sin(a), y: -r * Math.cos(a) }
}
