/**
 * Temas (variações de fundo) do mapa de estrelas. Paleta da marca Espaço Amori
 * (cores derivadas das CSS vars `--ori-*` em app/globals.css).
 */

export type SkyThemeName = 'noite' | 'espaco' | 'creme' | 'rose'

export interface SkyTheme {
  /** stops do gradiente radial da página (do centro p/ a borda) */
  page: string[]
  /** stops do gradiente radial do disco do céu */
  disk: string[]
  /** se definido, todas as estrelas usam esta cor (tinta) em vez da cor por índice B-V */
  starInk: string | null
  /** halo branco nas estrelas brilhantes (só faz sentido em fundo escuro) */
  glow: boolean
  /** cor das linhas de constelação comuns (rgba com alfa embutido) */
  line: string
  /** anel do horizonte + cardeais */
  ring: string
  /** constelação do signo destacada + rótulo */
  accent: string
  /** cor dos nomes do casal */
  name: string
  /** cor do subtítulo (local/data) */
  sub: string
  /** cor do wordmark */
  mark: string
  moonLit: string
  moonDark: string
}

/** Cor (triplo RGB p/ rgba) da Via Láctea conforme o tema: clara em fundo escuro, escura em fundo claro. */
export function milkyColor(theme: SkyTheme): string {
  return theme.starInk ? '46,43,94' : '200,212,245'
}

const GOLD = '#D4AF37'
const ROSE = '#D18A9E'
const ROSE_DARK = '#B86B8A'
const CREAM = '#F9F5F0'
const NAVY = '#2E2B5E'

export const SKY_THEMES: Record<SkyThemeName, SkyTheme> = {
  noite: {
    page: ['#13152e', '#05060f'],
    disk: ['#10122b', '#0a0b1c', '#070814'],
    starInk: null,
    glow: true,
    line: 'rgba(180,196,255,0.22)',
    ring: GOLD,
    accent: GOLD,
    name: CREAM,
    sub: ROSE,
    mark: GOLD,
    moonLit: '#f4f1e4',
    moonDark: '#1c1e3a',
  },
  espaco: {
    page: ['#06070c', '#000000'],
    disk: ['#0a0b14', '#050609', '#000000'],
    starInk: null,
    glow: true,
    line: 'rgba(170,188,255,0.20)',
    ring: GOLD,
    accent: GOLD,
    name: CREAM,
    sub: ROSE,
    mark: GOLD,
    moonLit: '#f4f1e4',
    moonDark: '#15151f',
  },
  creme: {
    page: ['#FBF8F3', '#F2EBDF'],
    disk: ['#FBF8F3', '#F5EFE4', '#EFE7D7'],
    starInk: NAVY,
    glow: false,
    line: 'rgba(46,43,94,0.30)',
    ring: ROSE_DARK,
    accent: ROSE_DARK,
    name: NAVY,
    sub: ROSE_DARK,
    mark: ROSE_DARK,
    moonLit: NAVY,
    moonDark: '#EFE7D7',
  },
  rose: {
    page: ['#FDF1F1', '#F7E4E6'],
    disk: ['#2b2440', '#211c34', '#171327'],
    starInk: null,
    glow: true,
    line: 'rgba(209,138,158,0.30)',
    ring: ROSE,
    accent: ROSE,
    name: '#5b3a48',
    sub: ROSE_DARK,
    mark: ROSE_DARK,
    moonLit: '#fbeef0',
    moonDark: '#241c33',
  },
}
