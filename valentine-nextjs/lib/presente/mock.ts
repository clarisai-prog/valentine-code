import type { ExperienciaData } from './types'

// Mock APENAS do preview (/experiencia/preview). Não é usado em produção —
// /p/[slug] carrega dados REAIS via unlock → normalizePresente. Aqui usamos
// dados fake só pra ver todas as seções (entregáveis) renderizadas de uma vez.
export const mockExperiencia: ExperienciaData = {
  criador:      { nome: 'Ana' },
  destinatario: { nome: 'Bruno', apelido: 'Bru' },
  universo:     { principal: 'romantico' },
  historia: {
    marcaZero:      '2022-02-14',
    cidade:         'Lisboa',
    comoConheceram: 'Nos conhecemos numa viagem, por acaso, numa estação de trem.',
    periodo:        '2 anos',
  },
  carta:     { texto: 'Bruno,\n\nNão sei exatamente quando você virou o lugar mais seguro do mundo pra mim. Só sei que virou — e que eu não quero mais saber como é viver sem isso.\n\nEsse presente é um pedacinho do que a gente construiu. Vai com calma.' },
  cartaFinal:{ texto: 'E assim chegamos ao final desta experiência, mas não ao fim da nossa história. O melhor de tudo é saber que ainda tem muito caminho pela frente — e que eu quero andar todo ele com você.', assinatura: '— Ana' },
  galeria: {
    fotos: [
      { url: 'https://picsum.photos/seed/amori-g1/800/1000', orientacao: 'vertical', papel: 'galeria', momento: 'primeiro_encontro', pesoEmocional: 3 },
      { url: 'https://picsum.photos/seed/amori-g2/800/1000', orientacao: 'vertical', papel: 'galeria', momento: 'viagem', pesoEmocional: 2 },
      { url: 'https://picsum.photos/seed/amori-g3/800/1000', orientacao: 'vertical', papel: 'galeria', momento: 'cotidiano', pesoEmocional: 2 },
      { url: 'https://picsum.photos/seed/amori-g4/800/1000', orientacao: 'vertical', papel: 'galeria', momento: 'especial', pesoEmocional: 3 },
      { url: 'https://picsum.photos/seed/amori-g5/800/1000', orientacao: 'vertical', papel: 'galeria', momento: 'viagem', pesoEmocional: 1 },
      { url: 'https://picsum.photos/seed/amori-g6/800/1000', orientacao: 'vertical', papel: 'galeria', momento: 'conquista', pesoEmocional: 3 },
    ],
  },
  playlist: {
    items: [
      { titulo: 'Quando te vi', artista: 'Marés', motivo: 'Tocava no rádio na primeira vez que você riu daquele meu jeito.', embedUrl: 'aBcDe12345f', capa: 'https://picsum.photos/seed/amori-m1/240/240' },
      { titulo: 'Sem pressa', artista: 'Joana Lis', motivo: 'Nossa música de domingo de manhã, café e silêncio bom.', embedUrl: 'gHiJk67890l', capa: 'https://picsum.photos/seed/amori-m2/240/240' },
      { titulo: 'Casa', artista: 'Tom & Vera', motivo: 'A que a gente cantou alto na estrada, na primeira viagem.', embedUrl: 'mNoPq13579r', capa: 'https://picsum.photos/seed/amori-m3/240/240' },
    ],
  },
  flipCards: [
    { frente: 'Como tudo começou', verso: 'Uma estação de trem, uma mala perdida e uma pergunta.' },
  ],
  linhaTempo: [
    { titulo: 'O dia que tudo começou', data: '2022-02-14', descricao: 'Lisboa, plataforma 3.', icone: undefined},
    { titulo: 'Nossa primeira viagem', data: '2022-07-10', descricao: 'Estrada, mapa dobrado, playlist no talo.', icone: undefined},
    { titulo: 'A nossa casa', data: '2023-03-01', descricao: 'Caixas no chão e o primeiro café na cozinha vazia.', icone: undefined},
    { titulo: 'O pedido', data: '2024-02-14', descricao: 'Dois anos depois, no mesmo lugar de tudo.', icone: undefined},
    { titulo: 'Hoje', data: '2025-02-14', descricao: 'E a história só está começando.', icone: undefined},
  ],
  conquistas: [
    { titulo: 'Primeiros aventureiros', descricao: 'Nossa primeira viagem juntos.' },
  ],
  extras: {
    destino:      { ativo: true, signoCriador: 'Sagitário', signoDestinatario: 'Áries' },
    mapaEstrelas: { ativo: true, data: '2022-02-14' },
    jogo:         { ativo: false },
    proposta: {
      ativo:    true,
      texto:    'Você topa continuar escrevendo essa história comigo?',
      tipo:     'sim_nao',
      labelSim: 'Claro que sim',
      labelNao: 'Deixa eu pensar…',
    },
  },
  meta: { hash: 'mock-hash-001' },
}
