import type { ExperienciaData } from './types'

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
  carta:     { texto: 'Bruno,\n\nNão sei exatamente quando você virou o lugar mais seguro do mundo pra mim...' },
  cartaFinal:{ texto: 'E assim chegamos ao final desta experiência, mas não ao fim da nossa história.', assinatura: '— Ana' },
  galeria:   { fotos: [] },
  playlist:  { items: [] },
  flipCards: [
    { frente: '✈️ Como tudo começou', verso: 'Uma estação de trem, uma mala perdida e uma pergunta.' },
  ],
  linhaTempo: [
    { titulo: 'O dia que tudo começou', data: '2022-02-14', descricao: 'Lisboa, plataforma 3', icone: '✈️' },
  ],
  conquistas: [
    { titulo: '🌍 Primeiros aventureiros', descricao: 'Nossa primeira viagem juntos' },
  ],
  extras: {
    destino:      { ativo: true, signoCriador: 'Sagitário', signoDestinatario: 'Áries' },
    mapaEstrelas: { ativo: true, data: '2022-02-14' },
    jogo:         { ativo: false },
    proposta: {
      ativo:    true,
      texto:    'Você topa continuar escrevendo essa história comigo?',
      tipo:     'sim_nao',
      labelSim: 'Claro que sim! ❤️',
      labelNao: 'Deixa eu pensar...',
    },
  },
  meta: { hash: 'mock-hash-001' },
}
