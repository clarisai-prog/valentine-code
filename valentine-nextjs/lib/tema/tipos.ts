// Contrato de Tema da experiência do destinatário — o "slot" da personalização.
// Estado 0: resolverTema() devolve neutro (sem universo). Futuro: a personalização
// real é plugada no resolver, sem tocar as telas. Shape enxuto = só o que as telas leem.

export interface Tema {
  /** Glifo de marca no topo das telas (estado 0: ✦). Vazio '' = sem ornamento. */
  emoji: string
  /** Cor de destaque (CSS var de marca). */
  acento: string
  /** Textos das telas que tinham frase por universo. {{nome}} é trocado na tela. */
  textos: {
    abertura: string
    telaFinal: string
    modoDestino: string
  }
  /** Fonte dos títulos — serifa editorial (estado 0: nunca fonte script). */
  fonteTitulo: string
}
