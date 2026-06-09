import type { Tema } from './tipos'

export type { Tema } from './tipos'

// Estado 0 — experiência neutra, sem universo. Anti-AI-slop: glifo de marca (não
// emoji decorativo), serifa editorial (não fonte script), acento da paleta de marca.
// Quando o catálogo de universos existir, resolverTema(id) delega para ele;
// as telas não precisam mudar — só este arquivo muda.
export const TEMA_NEUTRO: Tema = {
  glifo: '✦',
  acento: 'var(--color-primary)',
  fonteTitulo: 'Georgia, serif',
  frases: {
    abertura:  '{{nome}}, alguém preparou uma surpresa só para você.',
    telaFinal: 'Até aqui, {{nome}} — e isto é só o começo.',
    carta:     'Uma carta especial',
  },
  labels: {
    galeria:             'Nossas memórias',
    galeriaSubtitulo:    'Cada foto conta um pedaço da nossa história',
    playlist:            'Nossa trilha sonora',
    playlistSubtitulo:   'As músicas que contam a nossa história',
    linhaTempo:          'Nossa linha do tempo',
    contadorAbertura:    'Nossa história começou há',
    contadorFechamento:  'e o melhor ainda está por vir.',
    destino:             'Compatibilidade',
    ceuEstelar:          'O céu da noite em que tudo começou',
    ceuEstelarDescricao: 'As estrelas exatamente como estavam — do lugar onde a história de vocês começou.',
  },
}

/**
 * Resolve o tema da experiência do destinatário.
 * ESTADO 0: ignora o universo, devolve sempre o neutro. Quando a personalização
 * real existir, ela entra AQUI (input + lógica) — as telas não precisam mudar.
 */
export function resolverTema(_id?: string | null): Tema {
  return TEMA_NEUTRO
}
