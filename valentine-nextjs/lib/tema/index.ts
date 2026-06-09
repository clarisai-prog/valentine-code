import type { Tema } from './tipos'

export type { Tema } from './tipos'

// Estado 0 — experiência neutra, sem universo. Anti-AI-slop: glifo de marca (não
// emoji decorativo), serifa editorial (não fonte script), acento da paleta de marca.
const TEMA_NEUTRO: Tema = {
  emoji: '✦',
  acento: 'var(--color-primary)',
  textos: {
    abertura: '{{nome}}, alguém preparou uma surpresa só para você.',
    telaFinal: 'Até aqui, {{nome}} — e isto é só o começo.',
    modoDestino: 'Compatibilidade',
  },
  fonteTitulo: 'Georgia, serif',
}

/**
 * Resolve o tema da experiência do destinatário.
 * ESTADO 0: ignora o universo, devolve sempre o neutro. Quando a personalização
 * real existir, ela entra AQUI (input + lógica) — as telas não precisam mudar.
 */
export function resolverTema(): Tema {
  return TEMA_NEUTRO
}
