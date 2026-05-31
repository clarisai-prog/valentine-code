/** Ponto 2D no espaço do nível. */
export interface Vec2 {
  readonly x: number
  readonly y: number
}

/** Segmento de plataforma: repete um tile `tiles` vezes na horizontal. */
export interface PlatformSegment {
  /** Centro do 1º tile. */
  readonly x: number
  readonly y: number
  /** Nº de tiles repetidos (default 1). */
  readonly tiles?: number
  /** Key da textura do tile (default 'chao'). */
  readonly texture?: string
}

/** Schema de um nível (data-driven). O gerador da F3 estendida produz este formato. */
export interface LevelData {
  readonly id: string
  readonly world: { readonly width: number; readonly height: number }
  readonly spawn: Vec2
  readonly platforms: ReadonlyArray<PlatformSegment>
  readonly coins: ReadonlyArray<Vec2>
  /** Bandeira do Amor — objetivo: tocar libera a experiência. */
  readonly flag: Vec2
  /** Checkpoints de respawn (F9). */
  readonly checkpoints?: ReadonlyArray<Vec2>
}

/** Config injetada pelo app pai via query string (a bridge da F5 popula). */
export interface GameConfigQuery {
  readonly linkHash: string | null
  readonly universo: string | null
}

/** Conquista: definida no setup, marcada ao coletar a moeda correspondente (F5). */
export interface Conquista {
  readonly id: string
  readonly titulo: string
  desbloqueada: boolean
}
