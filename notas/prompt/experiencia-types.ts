import type { UniversoId } from './universos';

// ─── Foto com metadados visuais e emocionais ────────────────────────────────
export interface FotoRow {
  url: string;
  /** Proporção original da imagem — usada pelo template para composição */
  orientacao: 'vertical' | 'horizontal' | 'quadrado';
  /**
   * Papel narrativo da foto dentro da experiência.
   * hero     → foto principal, ocupa tela cheia (use apenas 1)
   * destaque → foto grande em colagem, sem legenda obrigatória
   * galeria  → grid/carrossel padrão
   * polaroid → estilo polaroid com legenda obrigatória
   * fundo    → usada como background difuso de uma tela
   */
  papel: 'hero' | 'destaque' | 'galeria' | 'polaroid' | 'fundo';
  /**
   * Momento emocional que a foto representa.
   * Usado para ordenar e dar contexto narrativo à galeria.
   */
  momento:
    | 'primeiro_encontro'
    | 'cotidiano'
    | 'viagem'
    | 'especial'
    | 'familia'
    | 'conquista';
  /**
   * Peso emocional de 1 (memória simples) a 3 (momento marcante).
   * O template usa isso para dar tamanho/destaque proporcional.
   */
  pesoEmocional: 1 | 2 | 3;
  /** Legenda obrigatória quando papel = 'polaroid' */
  legenda?: string | null;
}

// ─── Playlist com motivo emocional por música ───────────────────────────────
export interface PlaylistItem {
  titulo: string;
  artista: string;
  /**
   * Por que essa música faz parte da história?
   * Exibido como micro-copy embaixo do título no player.
   * Obrigatório — sem isso a música não é exibida.
   */
  motivo: string;
  embedUrl?: string;
  capa?: string;
}

export interface PlaylistConfig {
  /** @deprecated use items[] para playlists com contexto emocional */
  titulo?: string;
  /** @deprecated */
  artista?: string;
  /** @deprecated */
  embedUrl?: string;
  /** @deprecated */
  capa?: string;
  items: PlaylistItem[];
}

// ─── Linha do tempo ─────────────────────────────────────────────────────────
export interface LinhaTempoRow {
  titulo: string;
  data: string;
  /**
   * Descrição de 1–3 frases do que aconteceu nesse momento.
   * Obrigatória para ativar a tela de linha do tempo.
   */
  descricao: string;
  icone?: string;
}

// ─── Conquistas com descrição real ──────────────────────────────────────────
export interface ConquistaRow {
  titulo: string;
  /**
   * Descrição de 1–2 frases da conquista — o que ela significa para o casal.
   * Obrigatória. Proibido usar "Conquista personalizada" como valor.
   */
  descricao: string;
  icone?: string;
}

export interface FlipCardRow { frente: string; verso: string; }

// ─── ExperienciaData — contrato principal ───────────────────────────────────
export interface ExperienciaData {
  criador:      { nome: string };
  destinatario: { nome: string; apelido?: string };
  universo:     { principal: UniversoId };
  historia: {
    marcaZero:       string;
    cidade:          string;
    comoConheceram:  string;
    /** Estação / período de quando se conheceram, ex: "verão de 2021" */
    periodo?:        string;
  };
  carta: {
    /**
     * Texto completo da carta.
     * Mínimo recomendado: 300 caracteres.
     * Estrutura esperada: parágrafo de abertura + corpo + encerramento.
     */
    texto: string;
  };
  cartaFinal: { texto: string; assinatura: string };
  galeria: {
    /**
     * Mínimo para ativar a tela: 5 fotos.
     * Deve incluir exatamente 1 foto com papel='hero'.
     * Fotos papel='polaroid' exigem legenda preenchida.
     */
    fotos: FotoRow[];
  };
  playlist: PlaylistConfig;
  flipCards:  FlipCardRow[];
  linhaTempo: LinhaTempoRow[];
  conquistas: ConquistaRow[];
  extras: {
    destino:     { ativo: boolean; signoCriador: string; signoDestinatario: string };
    mapaEstrelas:{ ativo: boolean; data: string };
    jogo:        { ativo: boolean };
    proposta: {
      ativo:   boolean;
      texto:   string;
      tipo:    'sim_nao' | 'pergunta_personalizada';
      labelSim?: string;
      labelNao?: string;
      opcoes?: string[];
    };
  };
  meta: { hash: string };
}
