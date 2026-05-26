/**
 * ai-output-schema.ts
 *
 * Schema que a IA DEVE seguir ao gerar conteúdo para um presente.
 * Este é o único contrato aceito. Qualquer campo faltando ou inválido
 * bloqueia o salvamento via validarOutputIA().
 *
 * Fluxo: IA gera AIOutputSchema → validarOutputIA() → normalizarAIParaExperiencia() → ExperienciaData
 */

import type { UniversoId } from './universos';

// ─── Foto descrita pela IA ───────────────────────────────────────────────────
export interface AIFoto {
  /**
   * Identificador semântico da foto.
   * A IA não atribui URLs — esse campo é preenchido pelo criador ao
   * fazer upload, associando cada upload a um slot pelo campo 'slot'.
   */
  slot:          string;                // ex: "foto_primeiro_encontro"
  orientacao:    'vertical' | 'horizontal' | 'quadrado';
  papel:         'hero' | 'destaque' | 'galeria' | 'polaroid' | 'fundo';
  momento:       'primeiro_encontro' | 'cotidiano' | 'viagem' | 'especial' | 'familia' | 'conquista';
  pesoEmocional: 1 | 2 | 3;
  legenda?:      string; // obrigatório quando papel = 'polaroid'
}

// ─── Item de playlist descrito pela IA ──────────────────────────────────────
export interface AIPlaylistItem {
  titulo:   string;
  artista:  string;
  /** Por que essa música representa a relação? 1–2 frases. Obrigatório. */
  motivo:   string;
}

// ─── Marco da linha do tempo descrito pela IA ───────────────────────────────
export interface AILinhaTempoItem {
  titulo:    string;
  data:      string; // formato DD/MM/AAAA
  /** O que aconteceu? 1–3 frases descritivas. Obrigatório. */
  descricao: string;
  icone?:    string;
}

// ─── Conquista descrita pela IA ─────────────────────────────────────────────
export interface AIConquista {
  titulo:    string;
  /** O que essa conquista significa para o casal? 1–2 frases. Obrigatório. */
  descricao: string;
  icone?:    string;
}

// ─── Schema completo de saída da IA ─────────────────────────────────────────
export interface AIOutputSchema {
  universo: UniversoId;

  criador:      { nome: string };
  destinatario: { nome: string; apelido?: string };

  historia: {
    marcaZero:      string; // data ISO: "AAAA-MM-DD"
    cidade:         string;
    comoConheceram: string; // 1–3 frases
    periodo?:       string; // "verão de 2021"
  };

  carta: {
    /**
     * Carta dividida em 3 partes para garantir estrutura emocional.
     * abertura : apresentação do sentimento — por que esta pessoa é especial
     * corpo    : 2–4 momentos concretos da relação, com detalhes específicos
     * encerramento: promessa, declaração ou pedido final
     * Cada parte deve ter ao menos 2 frases.
     */
    abertura:      string;
    corpo:         string;
    encerramento:  string;
  };

  cartaFinal: {
    texto:      string;
    assinatura: string;
  };

  /**
   * Slots de fotos — a IA descreve, o criador faz upload.
   * Mínimo: 5 slots. Exatamente 1 com papel='hero'.
   * Polaroids exigem legenda.
   */
  galeriaSlots: AIFoto[];

  /**
   * Músicas da playlist.
   * Mínimo: 3 itens. motivo obrigatório em todos.
   */
  playlistItems: AIPlaylistItem[];

  flipCards?: Array<{ frente: string; verso: string }>;

  /**
   * Marcos da linha do tempo.
   * Mínimo: 3 itens para ativar a tela.
   */
  linhaTempo?: AILinhaTempoItem[];

  /**
   * Conquistas do casal.
   * Mínimo: 2 itens. descricao obrigatória — proibido usar texto genérico.
   */
  conquistas?: AIConquista[];

  extras?: {
    destino?: {
      ativo:             boolean;
      signoCriador:      string;
      signoDestinatario: string;
    };
    mapaEstrelas?: {
      ativo: boolean;
      /** Data ISO do evento especial: "AAAA-MM-DD" */
      data:  string;
    };
    jogo?: { ativo: boolean };
    proposta?: {
      ativo:    boolean;
      texto:    string;
      tipo:     'sim_nao' | 'pergunta_personalizada';
      labelSim?:  string;
      labelNao?:  string;
      opcoes?:    string[];
    };
  };
}

// ─── Erros de validação ──────────────────────────────────────────────────────
export interface AIValidationError {
  campo:     string;
  mensagem:  string;
  bloqueante: boolean; // true = não salva; false = aviso apenas
}

// ─── Validador ──────────────────────────────────────────────────────────────
export function validarOutputIA(data: AIOutputSchema): AIValidationError[] {
  const erros: AIValidationError[] = [];

  // Carta
  const cartaTexto = [data.carta.abertura, data.carta.corpo, data.carta.encerramento].join(' ');
  if (cartaTexto.length < 300) {
    erros.push({
      campo: 'carta',
      mensagem: `Carta muito curta (${cartaTexto.length} chars). Mínimo: 300 caracteres.`,
      bloqueante: true,
    });
  }
  if (!data.carta.abertura || data.carta.abertura.split('.').length < 2) {
    erros.push({ campo: 'carta.abertura', mensagem: 'Abertura deve ter ao menos 2 frases.', bloqueante: true });
  }
  if (!data.carta.corpo || data.carta.corpo.split('.').length < 3) {
    erros.push({ campo: 'carta.corpo', mensagem: 'Corpo deve ter ao menos 3 frases com momentos concretos.', bloqueante: true });
  }

  // Galeria
  if (!data.galeriaSlots || data.galeriaSlots.length < 5) {
    erros.push({
      campo: 'galeriaSlots',
      mensagem: `Galeria com ${data.galeriaSlots?.length ?? 0} slots. Mínimo: 5.`,
      bloqueante: true,
    });
  }
  const heros = (data.galeriaSlots ?? []).filter(f => f.papel === 'hero');
  if (heros.length !== 1) {
    erros.push({
      campo: 'galeriaSlots.hero',
      mensagem: `Deve haver exatamente 1 foto com papel='hero'. Encontrado: ${heros.length}.`,
      bloqueante: true,
    });
  }
  (data.galeriaSlots ?? []).forEach((f, i) => {
    if (f.papel === 'polaroid' && !f.legenda) {
      erros.push({
        campo: `galeriaSlots[${i}].legenda`,
        mensagem: `Foto polaroid no slot '${f.slot}' precisa de legenda.`,
        bloqueante: true,
      });
    }
  });

  // Playlist
  if (!data.playlistItems || data.playlistItems.length < 3) {
    erros.push({
      campo: 'playlistItems',
      mensagem: `Playlist com ${data.playlistItems?.length ?? 0} itens. Mínimo: 3.`,
      bloqueante: true,
    });
  }
  (data.playlistItems ?? []).forEach((p, i) => {
    if (!p.motivo || p.motivo.trim().length < 20) {
      erros.push({
        campo: `playlistItems[${i}].motivo`,
        mensagem: `Música "${p.titulo}" sem motivo emocional. Descreva por que ela faz parte da história.`,
        bloqueante: true,
      });
    }
  });

  // Linha do tempo
  if (data.linhaTempo && data.linhaTempo.length > 0 && data.linhaTempo.length < 3) {
    erros.push({
      campo: 'linhaTempo',
      mensagem: `Linha do tempo com ${data.linhaTempo.length} marcos. Mínimo: 3 para ativar a tela.`,
      bloqueante: false,
    });
  }
  (data.linhaTempo ?? []).forEach((m, i) => {
    if (!m.descricao || m.descricao.trim().length < 30) {
      erros.push({
        campo: `linhaTempo[${i}].descricao`,
        mensagem: `Marco "${m.titulo}" sem descrição adequada. Mínimo 30 caracteres.`,
        bloqueante: true,
      });
    }
  });

  // Conquistas
  if (data.conquistas && data.conquistas.length > 0 && data.conquistas.length < 2) {
    erros.push({
      campo: 'conquistas',
      mensagem: 'Conquistas: mínimo 2 itens para ativar a tela.',
      bloqueante: false,
    });
  }
  const genericasProibidas = ['conquista personalizada', 'conquista especial', 'achievement'];
  (data.conquistas ?? []).forEach((c, i) => {
    if (!c.descricao || genericasProibidas.some(g => c.descricao.toLowerCase().includes(g))) {
      erros.push({
        campo: `conquistas[${i}].descricao`,
        mensagem: `Conquista "${c.titulo}" com descrição genérica. Escreva o que ela significa para o casal.`,
        bloqueante: true,
      });
    }
  });

  // Mapa de estrelas
  if (data.extras?.mapaEstrelas?.ativo) {
    const dataISO = data.extras.mapaEstrelas.data;
    if (!dataISO || !/^\d{4}-\d{2}-\d{2}$/.test(dataISO)) {
      erros.push({
        campo: 'extras.mapaEstrelas.data',
        mensagem: 'Data do mapa estelar inválida. Use o formato AAAA-MM-DD.',
        bloqueante: true,
      });
    }
  }

  // Proposta
  if (data.extras?.proposta?.ativo) {
    const p = data.extras.proposta;
    if (!p.texto || p.texto === 'Você aceita?' || p.texto.trim().length < 10) {
      erros.push({
        campo: 'extras.proposta.texto',
        mensagem: 'Proposta com texto genérico. Escreva a pergunta personalizada.',
        bloqueante: true,
      });
    }
    if (p.tipo === 'sim_nao' && (!p.labelSim || !p.labelNao)) {
      erros.push({
        campo: 'extras.proposta.labels',
        mensagem: 'Proposta sim/não precisa de labelSim e labelNao personalizados.',
        bloqueante: false,
      });
    }
  }

  return erros;
}
