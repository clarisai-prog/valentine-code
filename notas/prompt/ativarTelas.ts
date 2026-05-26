/**
 * ativarTelas.ts
 *
 * Centraliza as regras de qualidade mínima para ativar cada tela.
 * Substitui os booleans soltos no TemplateRomantico.
 *
 * Uso no template:
 *   const telas = montarSequencia(data);
 */

import type { ExperienciaData } from './experiencia-types';
import type { TelaId } from '../components/experiencia/ExperienciaContainer';

export interface RegrasTela {
  /**
   * Retorna true se a tela deve entrar na sequência.
   * false = tela pulada silenciosamente.
   */
  ativa: (data: ExperienciaData) => boolean;
  /**
   * Retorna aviso para o criador se o conteúdo está fraco
   * mas ainda passa o mínimo. null = sem aviso.
   */
  aviso?: (data: ExperienciaData) => string | null;
}

export const REGRAS_TELAS: Partial<Record<TelaId, RegrasTela>> = {
  tela01: {
    ativa: () => true, // abertura sempre ativa
  },

  tela02: {
    ativa: ({ carta }) => carta.texto.length >= 300,
    aviso: ({ carta }) =>
      carta.texto.length < 500
        ? `Carta curta (${carta.texto.length} chars). Cartas com 500+ chars criam experiências mais emocionais.`
        : null,
  },

  tela03: {
    ativa: ({ historia }) => !!historia.marcaZero && historia.marcaZero.length > 0,
  },

  tela04: {
    ativa: ({ playlist }) =>
      playlist.items.length >= 3 && playlist.items.every(i => !!i.motivo),
    aviso: ({ playlist }) =>
      playlist.items.some(i => !i.motivo)
        ? 'Algumas músicas estão sem motivo emocional. Preencha o campo "por que essa música?"'
        : null,
  },

  tela05: {
    ativa: ({ galeria }) => {
      const fotos = galeria.fotos;
      if (fotos.length < 5) return false;
      const temHero = fotos.some(f => f.papel === 'hero');
      return temHero;
    },
    aviso: ({ galeria }) => {
      const fotos = galeria.fotos;
      if (fotos.length < 8) return `${fotos.length} fotos. Com 8+ a galeria fica muito mais rica.`;
      return null;
    },
  },

  tela06: {
    ativa: ({ flipCards }) => flipCards.length >= 3,
  },

  tela07: {
    ativa: ({ linhaTempo }) =>
      linhaTempo.length >= 3 && linhaTempo.every(m => m.descricao.length >= 30),
    aviso: ({ linhaTempo }) =>
      linhaTempo.length < 5
        ? `Linha do tempo com ${linhaTempo.length} marcos. Com 5+ a história fica mais completa.`
        : null,
  },

  tela08: {
    ativa: ({ extras }) =>
      extras.destino.ativo &&
      !!extras.destino.signoCriador &&
      !!extras.destino.signoDestinatario,
  },

  tela09: {
    ativa: ({ extras }) => {
      if (!extras.mapaEstrelas.ativo) return false;
      const d = extras.mapaEstrelas.data;
      return !!d && /^\d{4}-\d{2}-\d{2}$/.test(d);
    },
  },

  tela10: {
    ativa: ({ extras }) => extras.jogo.ativo,
  },

  tela11: {
    ativa: ({ extras }) =>
      extras.proposta.ativo &&
      extras.proposta.texto.length >= 10 &&
      extras.proposta.texto !== 'Você aceita?',
  },

  tela11b: {
    ativa: ({ extras }) =>
      extras.proposta.ativo &&
      extras.proposta.tipo === 'pergunta_personalizada' &&
      (extras.proposta.opcoes ?? []).length >= 2,
  },

  tela12: {
    ativa: () => true, // encerramento sempre ativo
  },
};

/**
 * Monta a sequência de telas baseada nos dados e nas regras de qualidade.
 * Substitui o useMemo inline do TemplateRomantico.
 */
export function montarSequencia(data: ExperienciaData): TelaId[] {
  const ordem: TelaId[] = [
    'tela01', 'tela02', 'tela03', 'tela04', 'tela05',
    'tela06', 'tela07', 'tela08', 'tela09', 'tela10',
    'tela11', 'tela11b', 'tela12',
  ];

  return ordem.filter(id => {
    const regra = REGRAS_TELAS[id];
    if (!regra) return false;
    return regra.ativa(data);
  });
}

/**
 * Retorna todos os avisos de qualidade para exibir ao criador
 * antes de finalizar o presente.
 */
export function obterAvisosQualidade(data: ExperienciaData): Array<{ tela: TelaId; aviso: string }> {
  const avisos: Array<{ tela: TelaId; aviso: string }> = [];
  for (const [telaId, regra] of Object.entries(REGRAS_TELAS)) {
    if (regra?.aviso) {
      const msg = regra.aviso(data);
      if (msg) avisos.push({ tela: telaId as TelaId, aviso: msg });
    }
  }
  return avisos;
}
