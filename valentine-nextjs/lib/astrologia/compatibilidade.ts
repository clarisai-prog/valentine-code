// Compatibilidade do casal pelos elementos dos signos (Modo Destino).
// Determinístico. O score é mapeado pra faixa de EXIBIÇÃO 70–98% (piso
// romântico — num presente de amor o número nunca pode soar negativo).

export type Elemento = 'fogo' | 'terra' | 'ar' | 'agua'

const ELEMENTO_POR_SIGNO: Record<string, Elemento> = {
  'Áries': 'fogo', 'Leão': 'fogo', 'Sagitário': 'fogo',
  'Touro': 'terra', 'Virgem': 'terra', 'Capricórnio': 'terra',
  'Gêmeos': 'ar', 'Libra': 'ar', 'Aquário': 'ar',
  'Câncer': 'agua', 'Escorpião': 'agua', 'Peixes': 'agua',
}

export const ELEMENTO_LABEL: Record<Elemento, string> = {
  fogo: 'Fogo', terra: 'Terra', ar: 'Ar', agua: 'Água',
}

// Afinidade bruta por elemento (50–90): mesmo elemento alto; Fogo+Ar e
// Terra+Água altos (se alimentam); opostos menores. Simétrica.
const MATRIZ: Record<Elemento, Record<Elemento, number>> = {
  fogo: { fogo: 90, terra: 60, ar: 85, agua: 50 },
  terra: { fogo: 60, terra: 90, ar: 55, agua: 85 },
  ar: { fogo: 85, terra: 55, ar: 90, agua: 55 },
  agua: { fogo: 50, terra: 85, ar: 55, agua: 90 },
}

const PISO = 70
const TETO = 98

export interface Compatibilidade {
  score: number // % de exibição (70–98) — nunca negativo
  elementoCriador: Elemento | null
  elementoDestinatario: Elemento | null
}

export function elementoDoSigno(signo: string | null | undefined): Elemento | null {
  return signo ? (ELEMENTO_POR_SIGNO[signo] ?? null) : null
}

/**
 * Compatibilidade pelos elementos dos 2 signos. Mapeia o bruto (50–90) pra
 * faixa de exibição 70–98 (piso). Se faltar um signo, devolve o piso.
 */
export function compatibilidade(
  signoCriador: string | null | undefined,
  signoDestinatario: string | null | undefined,
): Compatibilidade {
  const eA = elementoDoSigno(signoCriador)
  const eB = elementoDoSigno(signoDestinatario)
  if (!eA || !eB) return { score: PISO, elementoCriador: eA, elementoDestinatario: eB }
  const bruto = MATRIZ[eA][eB] // 50–90
  const score = Math.round(PISO + ((bruto - 50) / (90 - 50)) * (TETO - PISO))
  return { score, elementoCriador: eA, elementoDestinatario: eB }
}
