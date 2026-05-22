// Textos do Contador ao Vivo — Tela 03
// 12 universos × 6 tipos de data = 72 combinações
//
// Estrutura da tela:
//   [frase_abertura]
//   X anos · Y meses · Z dias · HH:MM:SS   ← contador em tempo real
//   [frase_fechamento]
//
// Voz: criador falando (nossa/nosso/nos — primeira pessoa do casal)
// Teasers (pedido_namoro / pedido_casamento): sem números, voz poética do Ori
// Pós-sim: contador começa do zero a partir do momento do "Sim" na Tela 11

export type DataEspecialTipo =
  | "tornamos_casal"
  | "aniversario_casamento"
  | "data_especial"
  | "pedido_namoro"
  | "pedido_casamento"
  | "pos_sim"

export interface ContadorTexto {
  frase_abertura: string
  frase_fechamento: string | null
  is_teaser: boolean
}

export type ContadorUniverso = Record<DataEspecialTipo, ContadorTexto>

export const CONTADOR_TEXTOS: Record<string, ContadorUniverso> = {

  // ══════════════════════════════
  // ✈️ VIAGEM & AVENTURAS
  // ══════════════════════════════
  viagem: {
    tornamos_casal: {
      frase_abertura: "Nossa aventura juntos começou há",
      frase_fechamento: "e o melhor destino ainda está por vir.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Escolhemos viajar juntos pela vida há",
      frase_fechamento: "e essa é a viagem que nunca queremos que termine.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso dia especial, já exploramos juntos",
      frase_fechamento: "de momentos que nenhum mapa consegue guardar.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Alguns destinos a gente não planeja. Chegam de surpresa — e mudam tudo. Esse momento é um deles.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "A maior viagem da vida não cabe em nenhuma mala. Mas cabe em uma resposta. E essa hora chegou.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, nossa aventura dura",
      frase_fechamento: "e mal saímos do aeroporto.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🎬 HISTÓRIAS
  // ══════════════════════════════
  historias: {
    tornamos_casal: {
      frase_abertura: "Nossa história começou há",
      frase_fechamento: "e ainda estamos no melhor capítulo.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Escrevemos nosso roteiro juntos há",
      frase_fechamento: "e nenhum final poderia ser melhor que esse.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nossa cena especial, já se passaram",
      frase_fechamento: "e valeu cada segundo dessa história.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Toda grande história tem aquele momento que muda tudo. Esse é o nosso.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "Os melhores filmes têm uma cena que para o coração. Você está prestes a viver a nossa.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde o seu sim, nossa história dura",
      frase_fechamento: "e ainda estamos no primeiro ato.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🎮 GAMER
  // ══════════════════════════════
  gamer: {
    tornamos_casal: {
      frase_abertura: "Você aceitou jogar nossa história comigo há",
      frase_fechamento: "e ainda temos muitas fases pela frente.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Formamos nossa dupla há",
      frase_fechamento: "e continuamos sendo o melhor time que já joguei.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso checkpoint especial, já se passaram",
      frase_fechamento: "e cada fase valeu a pena.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Algumas missões a gente aceita antes mesmo de ler a descrição. Nossa começa agora.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "O jogo mais importante não tem tutorial. Mas tem uma pergunta que muda tudo — e ela está chegando.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, nossa aventura dura",
      frase_fechamento: "Bem-vindo ao nível mais importante.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🎵 MÚSICA
  // ══════════════════════════════
  musica: {
    tornamos_casal: {
      frase_abertura: "Nossa música toca há",
      frase_fechamento: "e ainda não enjoei nem um acorde.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Nossa canção já dura",
      frase_fechamento: "e só fica mais bonita com o tempo.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso verso especial, nossa playlist dura",
      frase_fechamento: "e cada segundo foi uma nota no lugar certo.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Algumas músicas a gente ouve e sabe — essa é a nossa. Esse momento é exatamente assim.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "A melhor parte de uma música é o refrão. Você está prestes a ouvir o nosso.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, nossa canção toca há",
      frase_fechamento: "e mal começou.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 💪 EVOLUÇÃO & CORPO
  // ══════════════════════════════
  evolucao: {
    tornamos_casal: {
      frase_abertura: "Evoluímos juntos há",
      frase_fechamento: "e cada dia foi um treino que valeu.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Construímos nossa parceria, dia a dia, há",
      frase_fechamento: "e ainda temos muito a conquistar juntos.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso marco especial, já crescemos juntos",
      frase_fechamento: "de superação, de entrega e de amor.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "A maior superação não é a do treino. É a de se entregar de verdade para alguém.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "Algumas metas a gente traça e nunca mais olha para trás. Você está prestes a traçar a mais importante.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, evoluímos juntos há",
      frase_fechamento: "Nosso PR mais importante já foi batido.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // ⚽ FUTEBOL & TORCIDA
  // ══════════════════════════════
  futebol: {
    tornamos_casal: {
      frase_abertura: "Nosso time existe há",
      frase_fechamento: "e continuamos invictos no que realmente importa.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Somos campeões juntos há",
      frase_fechamento: "e esse título nunca vai ser tirado de nós.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso jogo especial, já se passaram",
      frase_fechamento: "e nossa torcida só cresceu.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Alguns jogos a gente vai sem saber o placar — e sai campeão. Esse é um deles.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "A decisão mais importante da vida não tem VAR. Tem coração. E a hora chegou.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, nosso time existe há",
      frase_fechamento: "Placar: amor, de tudo.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🐾 PET & LAR
  // ══════════════════════════════
  pet: {
    tornamos_casal: {
      frase_abertura: "Nosso lar foi construído há",
      frase_fechamento: "e cada cantinho guarda uma memória nossa.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Dividimos nosso lar há",
      frase_fechamento: "e em nenhum outro lugar me sinto tão em casa.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso dia especial, já vivemos juntos",
      frase_fechamento: "de amor, bagunça e tudo que importa de verdade.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "O lar não é um lugar. É uma pessoa. E você está prestes a descobrir isso.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "A melhor parte de chegar em casa é saber que você vai estar lá — para sempre.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, nosso lar existe há",
      frase_fechamento: "e ficou muito mais bonito.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🔮 ASTROS & ENERGIA
  // ══════════════════════════════
  astros: {
    tornamos_casal: {
      frase_abertura: "Os astros alinharam para nós há",
      frase_fechamento: "e o universo sabia exatamente o que estava fazendo.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "O destino nos uniu há",
      frase_fechamento: "e cada estrela foi testemunha do nosso amor.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde que o universo nos marcou, já se passaram",
      frase_fechamento: "e tudo faz muito mais sentido agora.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Algumas coisas o universo planeja muito antes de a gente entender. Esse momento é um deles.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "Os astros esperaram muito tempo para alinhar esse momento. A hora chegou.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, o universo celebra conosco há",
      frase_fechamento: "Estava escrito nas estrelas.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🍥 ANIME & FANTASIA
  // ══════════════════════════════
  anime: {
    tornamos_casal: {
      frase_abertura: "Nossa história começou há",
      frase_fechamento: "e ainda estamos na melhor arc.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Nosso laço já dura",
      frase_fechamento: "e nenhum vilão vai romper isso.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso episódio especial, já se passaram",
      frase_fechamento: "e nossa saga só ficou mais intensa.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Todo protagonista tem aquele momento em que tudo muda. Esse é o nosso.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "As melhores histórias têm aquele arco que ninguém esperava. Estamos bem no meio do nosso.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, nossa história dura",
      frase_fechamento: "Opening novo. Capítulo um.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🏎️ MOTORES & ESTRADA
  // ══════════════════════════════
  motores: {
    tornamos_casal: {
      frase_abertura: "Nossa estrada juntos começou há",
      frase_fechamento: "e ainda não queremos frear.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Viemos rodando juntos há",
      frase_fechamento: "e nosso motor nunca deu defeito.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso quilômetro especial, já rodamos juntos",
      frase_fechamento: "e a estrada só melhora.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "As melhores estradas não têm GPS. A gente parte — e descobre o caminho. Nossa começa agora.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "Existem corridas que não têm volta. Essa é uma delas — e vale cada curva que vem pela frente.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, já rodamos juntos",
      frase_fechamento: "Motor ligado. Destino: sempre juntos.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🌾 AGRO & SERTANEJO
  // ══════════════════════════════
  agro: {
    tornamos_casal: {
      frase_abertura: "Nossa semente cresce há",
      frase_fechamento: "e a colheita só fica mais bonita.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Cultivamos nosso amor, de raiz, há",
      frase_fechamento: "e essa raiz nunca vai secar.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde nosso dia especial, cultivamos juntos",
      frase_fechamento: "de sol, de campo e de tudo que importa.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Algumas coisas na vida a gente planta sem saber o que vai crescer — e colhe o melhor. Nossa hora chegou.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "A melhor safra não vem da terra. Vem de duas pessoas que escolhem ficar juntas para sempre.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, nossa raiz tem",
      frase_fechamento: "e só vai crescer mais.",
      is_teaser: false,
    },
  },

  // ══════════════════════════════
  // 🤍 FÉ & PROPÓSITO
  // ══════════════════════════════
  fe: {
    tornamos_casal: {
      frase_abertura: "Deus escreveu nossa história há",
      frase_fechamento: "e cada dia foi uma bênção.",
      is_teaser: false,
    },
    aniversario_casamento: {
      frase_abertura: "Diante de Deus e da vida, somos um há",
      frase_fechamento: "e essa aliança nunca vai se partir.",
      is_teaser: false,
    },
    data_especial: {
      frase_abertura: "Desde que Deus nos marcou, já se passaram",
      frase_fechamento: "de gratidão e de amor que só Ele poderia criar.",
      is_teaser: false,
    },
    pedido_namoro: {
      frase_abertura: "Algumas orações são respondidas de um jeito que a gente não esperava. Esse momento é uma delas.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pedido_casamento: {
      frase_abertura: "O maior sim da vida não é só para uma pessoa — é para o propósito que Deus tem para nós dois. Esse momento chegou.",
      frase_fechamento: null,
      is_teaser: true,
    },
    pos_sim: {
      frase_abertura: "Desde que você disse sim, Deus celebra conosco há",
      frase_fechamento: "Que Ele abençoe cada segundo.",
      is_teaser: false,
    },
  },
}

// ─────────────────────────────────────────────
// Helper — retorna o texto correto para o contador
// ─────────────────────────────────────────────
export function getContadorTexto(
  universo: string,
  tipo: DataEspecialTipo
): ContadorTexto | null {
  return CONTADOR_TEXTOS[universo]?.[tipo] ?? null
}
