export const PLANO_PRECOS: Record<number, number> = {
  1: 79,   // Experiência Ori
  2: 109,  // Experiência Ori+
  3: 97,   // Amor Eterno (legado)
}

export const PLANO_NOMES: Record<number, string> = {
  1: 'Experiência Ori',
  2: 'Experiência Ori+',
  3: 'Amor Eterno',
}

export const PLANO_LIMITE_FOTOS: Record<number, number> = {
  1: 8,
  2: 15,
  3: 12,  // legado
}

export const PLANO_LIMITE_PLAYLIST: Record<number, number> = {
  1: 10,
  2: 20,
  3: 20,  // legado
}

export const PLANO_PERMANENTE: Record<number, boolean> = {
  1: false,  // 1 ano
  2: true,   // permanente
  3: true,   // legado
}

export const ADDON_PRECOS = {
  jornada:       19,
  ceu_estelar:   19,
  momento_final: 27,
} as const

// Legado — usado por componentes antigos ainda não migrados
export const JOGO_PRECOS: Record<number, number> = { 1: 27, 2: 19, 3: 14 }

// Jornada e Céu Estelar já incluídos no Ori+
export const PLANO_INCLUI_ADDONS: Record<number, (keyof typeof ADDON_PRECOS)[]> = {
  1: [],
  2: ['jornada', 'ceu_estelar'],
  3: ['jornada', 'ceu_estelar', 'momento_final'],  // legado
}
