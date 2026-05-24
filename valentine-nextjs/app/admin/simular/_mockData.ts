import type { UniversoId } from '@/lib/universos'
import type { ExperienciaData, PresenteRow, FotoRow, PlaylistItemRow } from '@/components/experiencia/types'

const BASE_PRESENTE: Omit<PresenteRow, 'config_universo' | 'metadados_casal'> = {
  id: 'preview-000000000000',
  usuario_id: 'preview-usuario',
  nome_criador: 'Ana',
  nome_destinatario: 'Bruno',
  nasc_criador: '05-12',
  nasc_destinatario: '03-21',
  signo_criador: 'Sagitário',
  signo_destinatario: 'Áries',
  marco_zero_data: '2022-02-14',
  data_especial: null,
  data_especial_tipo: null,
  data_especial_motivo: null,
  tipo_presente: 'relacionamento',
  titulo_presente: null,
  frase_especial: null,
  textos_abertos: {
    como_conheceram: 'Nos conhecemos numa viagem, por acaso, numa estação de trem. O destino sabia o que estava fazendo.',
    momento_marcante: 'A primeira vez que viajamos juntos e nos perdemos numa cidade estranha — foi o melhor dia.',
    ama_na_pessoa: 'A forma como você transforma qualquer lugar comum em aventura. Nunca tem tédio ao seu lado.',
    torna_diferente: 'A gente ri das mesmas coisas ridículas e chora pelos mesmos filmes. Isso não tem preço.',
  } as unknown as PresenteRow['textos_abertos'],
  carta_texto: `Bruno,

Não sei exatamente quando você virou o lugar mais seguro do mundo pra mim. Mas foi acontecendo, quietinho, em cada conversa longa, em cada silêncio confortável, em cada vez que você me fez rir sem nem tentar.

Esse universo que eu criei aqui é uma tentativa de guardar o que não cabe em palavras. Cada foto, cada música, cada memória — foi escolhida pensando em você.

Obrigada por ser exatamente você.`,
  carta_assinatura: 'Com todo o meu amor, Ana',
  modulos_ativos: {
    playlist: true,
    galeria: true,
    flip_cards: true,
    curiosidades_data: true,
    linha_do_tempo: true,
    modo_destino: true,
    conquistas: true,
    proposta: true,
    pergunta_personalizada: {
      ativa: true,
      pergunta: 'O que esse momento significou para você?',
      formato: 'texto_livre',
      opcoes: [],
      mensagem_pos: 'Obrigada por compartilhar isso comigo ❤️',
    },
    carta_final: {
      ativa: true,
      texto: 'E assim chegamos ao final desta experiência, mas não ao fim da nossa história. Cada vez que você abrir isso, vai estar guardado aqui, esperando por você.',
      assinatura: '— Ana',
    },
  } as unknown as PresenteRow['modulos_ativos'],
  layout_galeria: 'cartoes',
  flip_cards_gerados: [
    { frente: '✈️ Como tudo começou', verso: 'Uma estação de trem, uma mala perdida e uma pergunta: "você sabe onde fica a plataforma 3?" Foi assim.' },
    { frente: '💫 Nosso momento favorito', verso: 'Nos perdemos numa cidade estranha e encontramos aquela cafeteria minúscula. Tomamos café por 4 horas.' },
    { frente: '❤️ O que mais amo em você', verso: 'A forma como você transforma qualquer coisa mundana em aventura.' },
    { frente: '🌟 O que nos torna únicos', verso: 'A gente consegue ficar em silêncio sem que seja esquisito. Isso é raro.' },
  ] as unknown as PresenteRow['flip_cards_gerados'],
  mapa_estrelas_url: null,
  addon_jogo: false,
  progresso_jogo: 0,
  email_destinatario: null,
  primeiro_acesso_em: null,
  ultimo_aviso_aniversario_em: null,
  codigo_protecao: 'AMOR2024',
  link_hash: 'preview000001',
  plano_tipo: 2,
  status_ativo: true,
  expira_em: null,
  created_at: '2024-02-14T12:00:00Z',
  updated_at: '2024-02-14T12:00:00Z',
  // v2 campos
  schema_version: 1,
  momento_tipo: null,
  momento_subtipo: null,
  momento_outro_texto: null,
  data_entrega: null,
  apelido_destinatario: null,
  cidade_encontro: null,
  como_conheceram: null,
  carta_final_texto: null,
  carta_final_assinatura: null,
  addon_ceu_estelar: false,
  addon_momento_final: false,
  momento_final_pergunta: null,
  momento_final_label_sim: null,
  momento_final_label_nao: null,
  status_pagamento: 'PAID',
}

function foto(id: string, tipo: FotoRow['tipo'], ordem: number, legenda?: string): FotoRow {
  const seeds: Record<string, number> = { capa: 10, galeria: 20 }
  const seed = (seeds[tipo] ?? 30) + ordem
  return {
    id,
    presente_id: 'preview-000000000000',
    url_storage: `https://picsum.photos/seed/${seed}/400/600`,
    tipo,
    ordem,
    legenda: legenda ?? null,
    created_at: '2024-02-14T12:00:00Z',
  }
}

export function gerarMockData(universoId: UniversoId): ExperienciaData {
  const presente: PresenteRow = {
    ...BASE_PRESENTE,
    config_universo: { universo_principal: universoId } as unknown as PresenteRow['config_universo'],
    metadados_casal: {
      cidade_encontro: 'Lisboa',
      horario_encontro: '14:30:00',
      nome_pet: universoId === 'pet' ? 'Thor' : undefined,
      time_futebol: universoId === 'futebol' ? 'Flamengo' : undefined,
      jogo_favorito: universoId === 'gamer' ? 'Zelda' : undefined,
      anime_favorito: universoId === 'anime' ? 'Fullmetal Alchemist' : undefined,
      artista_musical: universoId === 'musica' ? 'Coldplay' : undefined,
    } as unknown as PresenteRow['metadados_casal'],
  }

  const fotos: FotoRow[] = [
    foto('f1', 'galeria', 0, 'Aquele primeiro dia em Lisboa'),
    foto('f2', 'galeria', 1, 'O café que virou nosso lugar'),
    foto('f3', 'galeria', 2, 'Perdidos e felizes'),
    foto('f4', 'galeria', 3, 'A foto que quase não tiramos'),
  ]

  const playlist: PlaylistItemRow = {
    id: 'pl1',
    presente_id: 'preview-000000000000',
    config: {
      tipo: 'manual',
      musicas_manuais: [
        { titulo: 'Yellow', artista: 'Coldplay', motivo: 'Tocava quando nos conhecemos' },
        { titulo: 'Perfect', artista: 'Ed Sheeran', motivo: 'Nossa música' },
        { titulo: 'Die With A Smile', artista: 'Lady Gaga & Bruno Mars', motivo: 'Você colocou pra mim de surpresa' },
        { titulo: 'All of Me', artista: 'John Legend', motivo: 'Porque é exatamente isso' },
      ],
    } as unknown as PlaylistItemRow['config'],
    ordem: 0,
    created_at: '2024-02-14T12:00:00Z',
  }

  const linha_tempo = [
    { id: 'lt1', presente_id: 'preview', data_marco: '14/02/2022', titulo_evento: 'O dia que tudo começou — Lisboa, plataforma 3', icone: '✈️', ordem: 0, foto_url: null, created_at: '' },
    { id: 'lt2', presente_id: 'preview', data_marco: '14/06/2022', titulo_evento: 'Nossa primeira viagem juntos de verdade', icone: '🗺️', ordem: 1, foto_url: null, created_at: '' },
    { id: 'lt3', presente_id: 'preview', data_marco: '14/02/2023', titulo_evento: 'Primeiro aniversário — o jantar surpresa', icone: '🕯️', ordem: 2, foto_url: null, created_at: '' },
    { id: 'lt4', presente_id: 'preview', data_marco: '14/02/2024', titulo_evento: 'Dois anos, e a gente só melhora', icone: '💌', ordem: 3, foto_url: null, created_at: '' },
  ]

  const conquistas = [
    { id: 'c1', presente_id: 'preview', titulo_conquista: '🌍 Primeiros aventureiros', is_personalizada: true, icone_url: null, created_at: '' },
    { id: 'c2', presente_id: 'preview', titulo_conquista: '💑 Dupla inseparável', is_personalizada: true, icone_url: null, created_at: '' },
  ]

  const proposta = {
    id: 'prop1',
    presente_id: 'preview-000000000000',
    pergunta: 'Você topa continuar escrevendo essa história comigo?',
    label_sim: 'Claro que sim! ❤️',
    label_nao: 'Deixa eu pensar...',
    msg_sucesso: 'Sabia que você ia dizer sim. O universo já havia decidido. 💫',
    foi_respondida: false,
    resposta: null,
    respondida_em: null,
    created_at: '2024-02-14T12:00:00Z',
  }

  return { presente, fotos, playlist, linha_tempo, conquistas, proposta }
}
