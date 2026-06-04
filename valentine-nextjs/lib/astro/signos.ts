/**
 * Signo (PT) → constelação IAU (id do ofrohn/d3-celestial, Title-case 3 letras) + rótulo PT.
 * Fonte única reusada pela rota mapa-estrelas e pela Conexão Celestial (F3).
 */

interface SignoConstelacao {
  /** id IAU no catálogo ofrohn (ex.: 'Leo') */
  id: string
  /** rótulo em português (ex.: 'Leão') */
  label: string
}

const MAP: Record<string, SignoConstelacao> = {
  'áries': { id: 'Ari', label: 'Áries' },
  'touro': { id: 'Tau', label: 'Touro' },
  'gêmeos': { id: 'Gem', label: 'Gêmeos' },
  'câncer': { id: 'Cnc', label: 'Câncer' },
  'leão': { id: 'Leo', label: 'Leão' },
  'virgem': { id: 'Vir', label: 'Virgem' },
  'libra': { id: 'Lib', label: 'Libra' },
  'escorpião': { id: 'Sco', label: 'Escorpião' },
  'sagitário': { id: 'Sgr', label: 'Sagitário' },
  'capricórnio': { id: 'Cap', label: 'Capricórnio' },
  'aquário': { id: 'Aqr', label: 'Aquário' },
  'peixes': { id: 'Psc', label: 'Peixes' },
}

/** Resolve um signo em PT (case/acentos do banco) para a constelação. `null` se desconhecido. */
export function signoToConstelacao(signo?: string | null): SignoConstelacao | null {
  if (!signo) return null
  return MAP[signo.trim().toLowerCase()] ?? null
}
