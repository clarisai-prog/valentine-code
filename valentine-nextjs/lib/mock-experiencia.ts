import type { ExperienciaData } from './experiencia-types'

export const mockExperiencia: ExperienciaData = {
  criador:      { nome: 'Lucas' },
  destinatario: { nome: 'Ana', apelido: 'Aninha' },
  universo:     { principal: 'romantico' },

  historia: {
    marcaZero:      '2022-07-15',
    cidade:         'São Paulo',
    comoConheceram: 'Numa livraria da Vila Madalena, os dois pegaram o último exemplar de Cem Anos de Solidão ao mesmo tempo. Ela cedeu. Ele nunca devolveu — e ela nunca mais cobrou.',
    periodo:        'inverno de 2022',
  },

  carta: {
    texto: `Tem coisas que a gente não sabe explicar direito. Como aquela tarde de julho, frio de São Paulo, dentro de uma livraria que nenhum dos dois tinha entrado antes. Você foi a pessoa mais inesperada que eu já encontrei — e a mais certa.\n\nLembro do cheiro de café que vinha do boteco do lado quando a gente ficou duas horas na calçada depois da livraria, nenhum dos dois querendo pegar o metrô de volta. Lembro daquela viagem para Florianópolis quando a Kombi velha quebrou na Serra e você caiu de rir tanto que escorregou no barranco de grama. Lembro de você na cozinha do apartamento novo, improvisando receita cantarolando fora do tom. Lembro do dia de chuva pesada que virou maratona de filmes, você adormeceu no meu ombro no segundo filme.\n\nVocê mudou o que eu entendia por escolher. Obrigado por ter me deixado ficar com o livro. Obrigado por ficar também.`,
  },

  cartaFinal: {
    texto:      'De todos os universos possíveis, esse aqui — com você — é o que eu escolheria de novo.',
    assinatura: 'Lucas',
  },

  galeria: {
    fotos: [
      {
        url:           '/81dd87c4-64b0-4f76-bb6c-93fd2ef55c82.png',
        orientacao:    'vertical',
        papel:         'hero',
        momento:       'primeiro_encontro',
        pesoEmocional: 3,
      },
      {
        url:           '/331f0a47-6efa-4992-8067-d3620ee8d0ee.png',
        orientacao:    'horizontal',
        papel:         'polaroid',
        momento:       'primeiro_encontro',
        pesoEmocional: 3,
        legenda:       '2h na calçada. Nenhum dos dois quis ir embora.',
      },
    ],
  },

  playlist: {
    items: [
      { titulo: 'Era Uma Vez',      artista: 'NX Zero',     motivo: 'Tocava no rádio do boteco ao lado da livraria naquela primeira tarde.' },
      { titulo: 'Perfect',          artista: 'Ed Sheeran',  motivo: 'Dançando na varanda do chalé em Florianópolis sem que ninguém pedisse.' },
      { titulo: 'Gravity',          artista: 'John Mayer',  motivo: 'A música do apartamento em silêncio — o que a gente construiu devagar.' },
      { titulo: 'Trem-Bala',        artista: 'Ana Vilela',  motivo: 'Você colocou essa música num domingo de manhã e disse que era o que queria da vida.' },
      { titulo: 'Como Nossos Pais', artista: 'Elis Regina', motivo: 'Descobrimos juntos e já parecia nossa antes de terminar de tocar.' },
    ],
  },

  flipCards: [],

  linhaTempo: [
    { titulo: 'O livro que virou desculpa',             data: '2022-07-15', descricao: 'Os dois pegaram o último exemplar de Cem Anos de Solidão ao mesmo tempo. Ela cedeu. Ele nunca devolveu — e ela nunca mais cobrou.', icone: '📖' },
    { titulo: 'A tarde que não queria acabar',           data: '2022-07-15', descricao: 'O café virou duas horas na calçada. Cada um voltou pra casa mais tarde, mais leve, pensando no outro o caminho inteiro.', icone: '☕' },
    { titulo: 'A Kombi e o barranco de grama',           data: '2022-11-12', descricao: 'Primeira viagem juntos. O carro quebrou na Serra. Ficaram três horas na grama rindo de tudo. O guincho atrasou. Nenhum ligou pro problema.', icone: '🚗' },
    { titulo: 'As chaves do apartamento',                data: '2023-04-03', descricao: 'A cama não chegou no dia da mudança. Dormiram no chão rindo do caos. Foi quando ficou claro que o lar é a pessoa, não o lugar.', icone: '🔑' },
    { titulo: 'Um ano — o mesmo café, a mesma calçada', data: '2023-07-15', descricao: 'Jantar de aniversário no mesmo café da Vila Madalena. O garçom não sabia o porquê dos sorrisos. Só eles dois sabiam.', icone: '🥂' },
    { titulo: 'Hoje',                                    data: '2026-05-26', descricao: 'Cada dia que passa, fica mais claro que a melhor decisão daquela tarde foi ficar na calçada por mais um pouco.', icone: '✨' },
  ],

  conquistas: [
    { titulo: 'Sobrevivemos à Kombi — e rimos por 3 horas', descricao: 'Primeira viagem, carro quebrado, tarde inteira na grama. Prova de que funciona bem mesmo quando tudo vai errado.',              icone: '🛠️' },
    { titulo: 'Dormimos no chão e foi ótimo',                descricao: 'A cama atrasou na mudança. Acamparam no chão rodeados de caixas e acordaram rindo. O lar é a pessoa, não o lugar.',              icone: '🏠' },
    { titulo: 'A receita sem receita que ficou perfeita',    descricao: 'Geladeira pela metade, nenhuma receita seguida — o jantar ficou melhor que qualquer coisa que já pediram.',                       icone: '🍳' },
    { titulo: 'Um ano inteiro sem perder o humor',           descricao: 'Doze meses de convivência real — e a gente chegou ao aniversário ainda escolhendo um ao outro. Isso não é sorte. É construção.',  icone: '🎂' },
  ],

  extras: {
    destino:      { ativo: false, signoCriador: '', signoDestinatario: '' },
    mapaEstrelas: { ativo: false, data: '' },
    jogo:         { ativo: false },
    proposta:     { ativo: false, texto: '', tipo: 'sim_nao' },
  },

  meta: { hash: 'lucas-ana-preview-001' },
}
