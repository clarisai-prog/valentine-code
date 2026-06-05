export const PLANO_PRECOS: Record<number, number> = {
  1: 47,   // Essencial
  2: 79,   // Universo (mais escolhido)
  3: 97,   // Amor Eterno
}

export const PLANO_NOMES: Record<number, string> = {
  1: 'Essencial',
  2: 'Universo',
  3: 'Amor Eterno',
}

export const PLANO_LIMITE_FOTOS: Record<number, number> = {
  1: 5,
  2: 10,
  3: 12,
}

export const PLANO_LIMITE_PLAYLIST: Record<number, number> = {
  1: 5,
  2: 10,
  3: 20,
}

export const PLANO_VALIDADE: Record<number, string> = {
  1: '3 meses',
  2: '6 meses',
  3: '1 ano',
}

export const ADDON_PRECOS = {
  jornada:       19,
  ceu_estelar:   19,
  momento_final: 27,
} as const

// Jornada e Céu Estelar já incluídos no Universo; tudo incluído no Amor Eterno
export const PLANO_INCLUI_ADDONS: Record<number, (keyof typeof ADDON_PRECOS)[]> = {
  1: [],
  2: ['jornada', 'ceu_estelar'],
  3: ['jornada', 'ceu_estelar', 'momento_final'],
}
