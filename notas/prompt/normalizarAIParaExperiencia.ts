/**
 * normalizarAIParaExperiencia.ts
 *
 * Converte AIOutputSchema (saída da IA validada) + mapa de uploads
 * para ExperienciaData (consumido pelo template).
 *
 * Uso:
 *   const ai   = await gerarComIA(inputs);
 *   const erros = validarOutputIA(ai);
 *   if (erros.some(e => e.bloqueante)) throw new Error("IA gerou conteúdo inválido");
 *   const data  = normalizarAIParaExperiencia(ai, uploadMap);
 */

import type { AIOutputSchema } from './ai-output-schema';
import type { ExperienciaData, FotoRow, PlaylistConfig } from './experiencia-types';

/**
 * uploadMap: { [slot: string]: string }
 * Mapeamento de slot → URL real no storage.
 * Gerado quando o criador faz upload de cada foto identificada pelo slot.
 *
 * Exemplo:
 *   {
 *     "foto_primeiro_encontro": "https://storage.../abc.jpg",
 *     "foto_viagem_paris": "https://storage.../def.jpg"
 *   }
 */
export function normalizarAIParaExperiencia(
  ai: AIOutputSchema,
  uploadMap: Record<string, string>,
  hash: string,
): ExperienciaData {
  // ── Galeria ───────────────────────────────────────────────────────────────
  const fotos: FotoRow[] = ai.galeriaSlots
    .filter(slot => !!uploadMap[slot.slot]) // só inclui slots com upload real
    .map(slot => ({
      url:           uploadMap[slot.slot],
      orientacao:    slot.orientacao,
      papel:         slot.papel,
      momento:       slot.momento,
      pesoEmocional: slot.pesoEmocional,
      legenda:       slot.legenda ?? null,
    }));

  // Ordena: hero primeiro, depois por pesoEmocional desc, depois por momento narrativo
  const ordemMomento: Record<string, number> = {
    primeiro_encontro: 0,
    especial:          1,
    viagem:            2,
    conquista:         3,
    familia:           4,
    cotidiano:         5,
  };
  fotos.sort((a, b) => {
    if (a.papel === 'hero') return -1;
    if (b.papel === 'hero') return 1;
    if (b.pesoEmocional !== a.pesoEmocional) return b.pesoEmocional - a.pesoEmocional;
    return (ordemMomento[a.momento] ?? 9) - (ordemMomento[b.momento] ?? 9);
  });

  // ── Playlist ──────────────────────────────────────────────────────────────
  const playlist: PlaylistConfig = {
    items: ai.playlistItems.map(p => ({
      titulo:  p.titulo,
      artista: p.artista,
      motivo:  p.motivo,
    })),
  };

  // ── Carta — une as 3 partes em texto único ────────────────────────────────
  const cartaTexto = [
    ai.carta.abertura,
    ai.carta.corpo,
    ai.carta.encerramento,
  ].filter(Boolean).join('\n\n');

  // ── Linha do tempo — ordena cronologicamente ──────────────────────────────
  const linhaTempo = (ai.linhaTempo ?? [])
    .map(m => ({ ...m }))
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());

  // ── ExperienciaData final ─────────────────────────────────────────────────
  return {
    criador:      ai.criador,
    destinatario: ai.destinatario,
    universo:     { principal: ai.universo },
    historia: {
      marcaZero:      ai.historia.marcaZero,
      cidade:         ai.historia.cidade,
      comoConheceram: ai.historia.comoConheceram,
      periodo:        ai.historia.periodo,
    },
    carta:      { texto: cartaTexto },
    cartaFinal: ai.cartaFinal,
    galeria:    { fotos },
    playlist,
    flipCards:  ai.flipCards ?? [],
    linhaTempo,
    conquistas: (ai.conquistas ?? []).map(c => ({
      titulo:    c.titulo,
      descricao: c.descricao,
      icone:     c.icone,
    })),
    extras: {
      destino: ai.extras?.destino ?? {
        ativo: false, signoCriador: '', signoDestinatario: '',
      },
      mapaEstrelas: ai.extras?.mapaEstrelas ?? { ativo: false, data: '' },
      jogo:         ai.extras?.jogo ?? { ativo: false },
      proposta:     ai.extras?.proposta ?? {
        ativo: false, texto: '', tipo: 'sim_nao',
      },
    },
    meta: { hash },
  };
}
