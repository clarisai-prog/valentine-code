// Contrato de Tema da experiência do destinatário — o "slot" da personalização.
// Estado 0: resolverTema() devolve neutro (sem universo). Futuro: catálogo de universos
// implementa este contrato e resolverTema(id) retorna o tema certo — as telas não mudam.

export interface Tema {
  /** Glifo tipográfico de identidade (não emoji). Estado 0: '✦'. */
  glifo: string

  /** 1 cor de destaque em hex. Usada em botões, barras, destaques. */
  acento: string

  /** Fonte dos títulos. Estado 0: Georgia, serif. */
  fonteTitulo: string

  /** Frases narrativas — aparecem inteiras, com peso emocional. Suportam {{nome}}. */
  frases: {
    abertura:  string   // TelaAbertura — boas-vindas
    telaFinal: string   // TelaFim — encerramento
    carta:     string   // TelaCarta — eyebrow acima do texto da carta
  }

  /** Labels de seção — substituem títulos hardcoded nas telas de conteúdo. */
  labels: {
    galeria:             string   // TelaGaleria — título principal
    galeriaSubtitulo:    string   // TelaGaleria — linha abaixo do título
    playlist:            string   // TelaPlaylist — título principal
    playlistSubtitulo:   string   // TelaPlaylist — linha abaixo do título
    linhaTempo:          string   // TelaLinhaTempo — título principal
    contadorAbertura:    string   // TelaContador — frase acima dos números
    contadorFechamento:  string   // TelaContador — frase abaixo dos números
    destino:             string   // TelaDestino — título do medidor
    ceuEstelar:          string   // TelaCeuEstelar — título
    ceuEstelarDescricao: string   // TelaCeuEstelar — linha descritiva
  }
}
