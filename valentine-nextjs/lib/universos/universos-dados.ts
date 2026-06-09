// ⚠️ DEPRECADO (refatoração estado-zero, 2026-06-09): a camada de universo foi
// aposentada — entrega, APIs, dashboard, admin e pele nova não leem mais daqui.
// Únicos leitores restantes: StepUniverso + PreviewVivo do wizard VIVO (/criar),
// que segue intocado até o flip da pele nova. No flip, deletar este arquivo junto.
export type UniversoId =
  | 'viagem'
  | 'historias'
  | 'gamer'
  | 'musica'
  | 'evolucao'
  | 'futebol'
  | 'pet'
  | 'astros'
  | 'anime'
  | 'motores'
  | 'agro'
  | 'fe'

export type ConfigUniverso = {
  id: UniversoId
  emoji: string
  nome: string
  paleta: {
    background: string
    textoPrincipal: string
    textoSecundario: string
    cards: string
    botoes: string
    particulas: string
  }
  microcopys: {
    contador: string
    galeria: string
    playlist: string
    linhaDoTempo: string
    flipCards: string
    modoDestino: string
    conquistas: string
  }
  ori: {
    aura: string
    capa: string
    segura: string
    bau: string[]
  }
  frases: {
    abertura: string
    carta: string
    jogo: string
    telaFinal: string
  }
  jogo: {
    personagem: string
    cenario: string[]
    coletaveis: string[]
    obstaculos: string[]
  }
}

export const UNIVERSOS: Record<UniversoId, ConfigUniverso> = {
  viagem: {
    id: 'viagem',
    emoji: '✈️',
    nome: 'Viagem & Aventuras',
    paleta: {
      background: '#0D2E4C',
      textoPrincipal: '#F5EDD6',
      textoSecundario: '#F4C56A',
      cards: '#1B4F72',
      botoes: '#2E9E94',
      particulas: 'estrelas e faíscas douradas',
    },
    microcopys: {
      contador: 'Rota percorrida juntos',
      galeria: 'Cartões postais',
      playlist: 'Trilha da viagem',
      linhaDoTempo: 'Mapa da nossa jornada',
      flipCards: 'Postais do coração',
      modoDestino: 'Destino em comum',
      conquistas: 'Carimbos de memória',
    },
    ori: {
      aura: 'Luz de farol de avião / bússola luminosa',
      capa: 'Colete de explorador com bússola pendurada no pescoço',
      segura: 'Uma bússola vintage dourada',
      bau: ['Passaporte carimbado', 'Mapas dobrados', 'Polaroids de viagem'],
    },
    frases: {
      abertura: 'Apertem os cintos. A história de vocês vai pousar agora.',
      carta: 'Essa mensagem viajou pelo tempo e espaço até chegar em você.',
      jogo: 'Próxima parada: a memória mais bonita de vocês.',
      telaFinal: 'Essa foi só mais uma parada. A jornada de vocês não tem destino final.',
    },
    jogo: {
      personagem: 'Ori com mochila de explorador, boné, óculos de sol',
      cenario: [
        'Praia ao entardecer — areia, palmeiras, ondas suaves',
        'Estrada na montanha — serra, nevoeiro, mata fechada',
        'Aeroporto / partida — pista, avião ao fundo, céu aberto',
      ],
      coletaveis: ['Polaroids', 'Passaportes carimbados', 'Selos postais', 'Mapas dobrados'],
      obstaculos: ['Tempestades', 'Malas caídas na estrada', 'Pedras', 'Galhos'],
    },
  },

  historias: {
    id: 'historias',
    emoji: '🎬',
    nome: 'Histórias',
    paleta: {
      background: '#2A0808',
      textoPrincipal: '#FDF8F5',
      textoSecundario: '#D4AF37',
      cards: '#4A0E0E',
      botoes: '#FFD700',
      particulas: 'Pó de ouro / faíscas',
    },
    microcopys: {
      contador: 'Duração da nossa história',
      galeria: 'Cenas de película',
      playlist: 'Trilha sonora original',
      linhaDoTempo: 'Roteiro da nossa história',
      flipCards: 'Cenas secretas',
      modoDestino: 'Nota da crítica especializada',
      conquistas: 'Prêmios de bilheteria',
    },
    ori: {
      aura: 'Foco de luz de projetor de cinema vindo das costas',
      capa: 'Veludo vermelho com detalhes dourados nas bordas',
      segura: 'Uma claquete pequena',
      bau: ['Ingressos de cinema vintage', 'Rolos de película fotográfica'],
    },
    frases: {
      abertura: 'Prepare a pipoca. O filme de vocês vai começar.',
      carta: 'Essa cena não estava no roteiro. Foi escrita só para você.',
      jogo: 'Ação! Abra a próxima cena.',
      telaFinal: 'O filme de vocês ainda tem muitas continuações pela frente.',
    },
    jogo: {
      personagem: 'Ori com capa de diretor, megafone na mão',
      cenario: [
        'Estúdio de cinema — set de filmagem, câmeras, spots',
        'Sala de cinema escura — poltronas, tela grande ao fundo',
        'Biblioteca mágica — estantes gigantes, luz de leitura',
      ],
      coletaveis: ['Claquetes douradas', 'Rolos de filme', 'Ingressos', 'Capas de livro'],
      obstaculos: ['Refletores caídos', 'Câmeras bloqueando o caminho', 'Cortinas fechadas'],
    },
  },

  gamer: {
    id: 'gamer',
    emoji: '🎮',
    nome: 'Gamer',
    paleta: {
      background: '#1A0A2E',
      textoPrincipal: '#F0F0FF',
      textoSecundario: '#39FF14',
      cards: '#2D1B69',
      botoes: '#0080FF',
      particulas: 'Pixels e partículas neon',
    },
    microcopys: {
      contador: 'Tempo de campanha',
      galeria: 'Cards de conquista',
      playlist: 'Trilha sonora épica',
      linhaDoTempo: 'Fases desbloqueadas',
      flipCards: 'Itens raros',
      modoDestino: 'Barra de sinergia',
      conquistas: 'Achievements',
    },
    ori: {
      aura: 'Halo de pixels e partículas de XP em volta da cabeça',
      capa: 'Armadura leve com LEDs roxos e azuis',
      segura: 'Um controle de videogame',
      bau: ['Itens raros pixelados', 'Poções de amor', 'Troféus 8-bit'],
    },
    frases: {
      abertura: 'Missão iniciada. Prepare-se para desbloquear o melhor capítulo de vocês.',
      carta: 'Item raro encontrado. Leia com cuidado — foi craftado especialmente para você.',
      jogo: 'Nível carregado. Mostrem que vocês são a dupla invencível.',
      telaFinal: 'Missão cumprida. Mas o jogo de vocês ainda tem muitas fases pela frente.',
    },
    jogo: {
      personagem: 'Ori com headset e armadura neon roxo/azul',
      cenario: [
        'Mundo pixelado verde (Nível 1 = tutorial) — plataformas simples',
        'Dungeon de pedra com armadilhas — neon azul',
        'Espaço sideral com plataformas flutuantes — roxo profundo',
      ],
      coletaveis: ['Moedas pixeladas', 'Itens raros', 'Cristais de energia', 'Poções'],
      obstaculos: ['Inimigos pixelados', 'Armadilhas de fogo', 'Portais bloqueados', 'Espinhos'],
    },
  },

  musica: {
    id: 'musica',
    emoji: '🎵',
    nome: 'Música',
    paleta: {
      background: '#1C1040',
      textoPrincipal: '#FFFFFF',
      textoSecundario: '#FFE135',
      cards: '#2D1B53',
      botoes: '#FF3D9A',
      particulas: 'Notas musicais flutuantes',
    },
    microcopys: {
      contador: 'Beat da nossa história',
      galeria: 'Capas de álbum',
      playlist: 'Nossa playlist',
      linhaDoTempo: 'Faixas da nossa história',
      flipCards: 'Notas escondidas',
      modoDestino: 'Harmonia do casal',
      conquistas: 'Discos desbloqueados',
    },
    ori: {
      aura: 'Ondas de som visíveis em cores neon em volta do corpo',
      capa: 'Jaqueta de show preta com detalhes dourados e patches de bandas',
      segura: 'Um disco de vinil girando suavemente',
      bau: ['Ingressos de show', 'Discos raros', 'Setlists manuscritos'],
    },
    frases: {
      abertura: 'Essa playlist foi feita especialmente para você. Aperta o play.',
      carta: 'Esse verso foi composto na quietude de quem ama de verdade.',
      jogo: 'Próxima faixa: desbloqueie e deixa tocar.',
      telaFinal: 'A música de vocês ainda tem muitos compassos para escrever juntos.',
    },
    jogo: {
      personagem: 'Ori com fones de ouvido e microfone',
      cenario: [
        'Estúdio de gravação — mesas, headphones, equipamentos',
        'Palco de show — luzes, caixas de som, multidão ao fundo',
        'Festival ao ar livre — palco principal, fogos, céu de noite',
      ],
      coletaveis: ['Discos de vinil', 'Notas musicais', 'Ingressos de show', 'Púas douradas'],
      obstaculos: ['Alto-falantes caídos', 'Cabos no chão', 'Luzes piscando', 'Caixas de som'],
    },
  },

  evolucao: {
    id: 'evolucao',
    emoji: '💪',
    nome: 'Evolução & Corpo',
    paleta: {
      background: '#111111',
      textoPrincipal: '#F5F5F5',
      textoSecundario: '#FF6B2B',
      cards: '#222222',
      botoes: '#FF4500',
      particulas: 'Raios e sparks de energia',
    },
    microcopys: {
      contador: 'Tempo de evolução',
      galeria: 'Cards de conquista',
      playlist: 'Playlist do treino',
      linhaDoTempo: 'Progresso do casal',
      flipCards: 'Séries do amor',
      modoDestino: 'Performance emocional',
      conquistas: 'Metas batidas',
    },
    ori: {
      aura: 'Raios de energia laranja irradiando do corpo',
      capa: 'Regata fitness e tênis de corrida',
      segura: 'Um halter estilizado em dourado',
      bau: ['Fitas de campeão', 'Medalhas de corrida', 'Suplementos vintage'],
    },
    frases: {
      abertura: 'Aquece o coração. O treino mais importante de vocês vai começar.',
      carta: 'Isso não é PR de academia. É o PR do amor de vocês.',
      jogo: 'Mais uma série. Prove que essa dupla não desiste.',
      telaFinal: 'Relacionamento é como treino: fica melhor a cada dia que você aparece.',
    },
    jogo: {
      personagem: 'Ori com regata e tênis de corrida, visual atlético',
      cenario: [
        'Academia — esteiras, pesos, espelhos',
        'Pista de corrida ao ar livre — amanhecer, natureza',
        'Arena de competição — pódio ao fundo, holofotes',
      ],
      coletaveis: ['Medalhas', 'Troféus', 'Suplementos', 'Fitas de chegada'],
      obstaculos: ['Pesos caídos', 'Barras no caminho', 'Obstáculos de crossfit', 'Poças'],
    },
  },

  futebol: {
    id: 'futebol',
    emoji: '⚽',
    nome: 'Futebol & Torcida',
    paleta: {
      background: '#0A2E1A',
      textoPrincipal: '#FFFFFF',
      textoSecundario: '#FFD700',
      cards: '#1A4D2E',
      botoes: '#FFD700',
      particulas: 'Confetes coloridos',
    },
    microcopys: {
      contador: 'Placar do nosso tempo',
      galeria: 'Cards de álbum',
      playlist: 'Hino do casal',
      linhaDoTempo: 'Melhores lances',
      flipCards: 'Cartões de memória',
      modoDestino: 'Placar da sintonia',
      conquistas: 'Troféus do time',
    },
    ori: {
      aura: 'Holofote de estádio vindo de cima',
      capa: 'Camisa de time com número especial (#1) e detalhes dourados',
      segura: 'Uma bola de futebol dourada',
      bau: ['Camisas antigas', 'Ingressos de jogo', 'Bandeirinhas'],
    },
    frases: {
      abertura: 'O estádio está cheio. E essa partida é só de vocês dois.',
      carta: 'Esse bilhete não precisa de ingresso — mas vale mais do que qualquer jogo.',
      jogo: 'Pra fazer gol, precisa de parceria. Vocês têm isso de sobra.',
      telaFinal: 'Campeonato em andamento. Vocês são a dupla que vai longe.',
    },
    jogo: {
      personagem: 'Ori com camisa de futebol e chuteira',
      cenario: [
        'Campo de treino — grama, gol simples, tarde de sol',
        'Vestiário e túnel — acesso ao estádio, emoção pré-jogo',
        'Estádio cheio à noite — holofotes, torcida ao fundo, copa',
      ],
      coletaveis: ['Bolas douradas', 'Troféus', 'Camisas', 'Canecas de campeão'],
      obstaculos: ['Marcadores de campo', 'Arquibancadas bloqueando', 'Chutes adversários'],
    },
  },

  pet: {
    id: 'pet',
    emoji: '🐾',
    nome: 'Pet & Lar',
    paleta: {
      background: '#3D1F0A',
      textoPrincipal: '#FEF5E7',
      textoSecundario: '#E07B3B',
      cards: '#6B3220',
      botoes: '#F5A623',
      particulas: 'Patinhas flutuando / corações',
    },
    microcopys: {
      contador: 'Tempo de família',
      galeria: 'Retratos de família',
      playlist: 'Sons de casa',
      linhaDoTempo: 'Memórias com patinhas',
      flipCards: 'Memórias guardadas',
      modoDestino: 'Família em sintonia',
      conquistas: 'Memórias da família',
    },
    ori: {
      aura: 'Luz suave de lamparina / lareira no fundo',
      capa: 'Avental com patinha bordada (referência ao lar)',
      segura: 'Uma patinha estilizada dourada',
      bau: ['Fotos de pet', 'Potes de ração vintage', 'Itens fofos do lar'],
    },
    frases: {
      abertura: 'Bem-vindo ao lar mais especial do universo. O de vocês.',
      carta: 'Esse bilhete tem cheiro de casa e gosto de amor de verdade.',
      jogo: 'Cada pata é uma lembrança. Abra a próxima com carinho.',
      telaFinal: 'Um lar se faz assim: um dia, uma memória, um latido de cada vez.',
    },
    jogo: {
      personagem: 'Ori com coleira estilizada e orelhinhas/cauda do pet do casal',
      cenario: [
        'Sala de estar aconchegante — sofá, almofadas, luz quente',
        'Jardim com quintal — grama, flores, dia ensolarado',
        'Parque pet-friendly — pista de agility, outros pets ao fundo',
      ],
      coletaveis: ['Ossinhos dourados', 'Coleiras', 'Patinhas', 'Bolas de pet'],
      obstaculos: ['Arranhadores de gato', 'Brinquedos espalhados', 'Bolas de lã', 'Potes'],
    },
  },

  astros: {
    id: 'astros',
    emoji: '🔮',
    nome: 'Astros & Energia',
    paleta: {
      background: '#0B0B2D',
      textoPrincipal: '#C8C0FF',
      textoSecundario: '#F4C56A',
      cards: '#1A1050',
      botoes: '#7C3AED',
      particulas: 'Estrelas, lua crescente, constelações',
    },
    microcopys: {
      contador: 'Órbitas completadas',
      galeria: 'Cartões astrais',
      playlist: 'Frequências do universo',
      linhaDoTempo: 'Constelação de marcos',
      flipCards: 'Cartas celestiais',
      modoDestino: 'Sintonia astral',
      conquistas: 'Estrelas conquistadas',
    },
    ori: {
      aura: 'Aura cósmica em violeta e dourado, lua crescente ao fundo',
      capa: 'Manto estrelado com bordado de constelações',
      segura: 'Um mapa astral pequeno enrolado',
      bau: ['Cartas de tarô', 'Cristais', 'Mapas astrais'],
    },
    frases: {
      abertura: 'As estrelas guardaram esse momento especialmente para você.',
      carta: 'Isso foi escrito antes de vocês se conhecerem. O universo sabia.',
      jogo: 'Siga as constelações. Cada estrela é uma memória de vocês.',
      telaFinal: 'Certas histórias são escritas no céu. A de vocês é uma delas.',
    },
    jogo: {
      personagem: 'Ori com manto estrelado, flutuando entre nebulosas',
      cenario: [
        'Céu noturno com constelações — observatório ao fundo',
        'Nebulosa colorida — plataformas flutuantes entre estrelas',
        'Portal cósmico — galáxia ao fundo, luz ao final',
      ],
      coletaveis: ['Estrelas douradas', 'Cristais violeta', 'Luas crescentes'],
      obstaculos: ['Meteoros', 'Buracos negros estilizados', 'Nuvens cósmicas'],
    },
  },

  anime: {
    id: 'anime',
    emoji: '🍥',
    nome: 'Anime & Fantasia',
    paleta: {
      background: '#0D1B3E',
      textoPrincipal: '#F0F8FF',
      textoSecundario: '#FF9EBC',
      cards: '#1A2F6B',
      botoes: '#FF4D8E',
      particulas: 'Pétalas de sakura, estrelas animadas',
    },
    microcopys: {
      contador: 'Temporadas juntos',
      galeria: 'Frames do episódio',
      playlist: 'Opening do nosso anime',
      linhaDoTempo: 'Arcos da nossa história',
      flipCards: 'Cenas do nosso anime',
      modoDestino: 'Compatibilidade do destino',
      conquistas: 'Arcos completados',
    },
    ori: {
      aura: 'Luz de chakra / aura de personagem poderoso em dourado e branco',
      capa: 'Uniforme de personagem de anime (estilo escola ou aventura, com símbolo do casal)',
      segura: 'Uma espada de luz estilizada ou orbe mágico',
      bau: ['Mangás', 'Cards de personagem', 'Itens especiais do anime'],
    },
    frases: {
      abertura: 'Episódio especial: essa temporada foi feita só para você.',
      carta: 'Essa é a cena que os fãs guardam para sempre.',
      jogo: 'Próximo arco desbloqueado. Vocês são os protagonistas.',
      telaFinal: 'Toda grande história tem uma cena assim. Essa foi a de vocês.',
    },
    jogo: {
      personagem: 'Ori em estilo anime com aura épica e uniforme de protagonista',
      cenario: [
        'Cidade japonesa estilizada — sakuras, ruas animadas',
        'Floresta mágica — luz filtrada entre árvores, criaturas mágicas',
        'Portal dimensional — mundo fantástico, luz épica ao final',
      ],
      coletaveis: ['Esferas de poder', 'Pétalas de sakura', 'Cristais mágicos', 'Pergaminhos'],
      obstaculos: ['Vilões estilizados', 'Portais fechados', 'Névoa mágica', 'Chefões'],
    },
  },

  motores: {
    id: 'motores',
    emoji: '🏎️',
    nome: 'Motores & Estrada',
    paleta: {
      background: '#0A0A0A',
      textoPrincipal: '#F5F5F5',
      textoSecundario: '#FF1C1C',
      cards: '#1F1F1F',
      botoes: '#CC0000',
      particulas: 'Faíscas de metal, rastros de velocidade',
    },
    microcopys: {
      contador: 'Quilômetros rodados',
      galeria: 'Fotos da estrada',
      playlist: 'Trilha da estrada',
      linhaDoTempo: 'Paradas da nossa rota',
      flipCards: 'Mensagens do painel',
      modoDestino: 'Sintonia na estrada',
      conquistas: 'Troféus de pista',
    },
    ori: {
      aura: 'Rastro de velocidade em vermelho e laranja',
      capa: 'Jaqueta de piloto com capacete apoiado no braço',
      segura: 'Uma chave de ignição dourada',
      bau: ['Mapas de estrada', 'Pneus miniatura', 'Troféus de corrida'],
    },
    frases: {
      abertura: 'Motor ligado. Próxima parada: a história de vocês.',
      carta: 'Essa mensagem viajou na velocidade do coração.',
      jogo: 'Acelerou? Cada curva revela uma memória nova de vocês.',
      telaFinal: 'A estrada de vocês ainda tem muito asfalto pela frente.',
    },
    jogo: {
      personagem: 'Ori com capacete de piloto e jaqueta de couro',
      cenario: [
        'Estrada à noite — postes, asfalto brilhando',
        'Pista de corrida — boxes, pit stop, torcida',
        'Deserto em alta velocidade — céu aberto, horizonte sem fim',
      ],
      coletaveis: ['Chaves douradas', 'Troféus', 'Combustível especial', 'Pneus'],
      obstaculos: ['Pedras na pista', 'Curvas fechadas', 'Neblina', 'Pneus estourados'],
    },
  },

  agro: {
    id: 'agro',
    emoji: '🌾',
    nome: 'Agro & Sertanejo',
    paleta: {
      background: '#3B1F0A',
      textoPrincipal: '#F5E6C8',
      textoSecundario: '#D4A017',
      cards: '#5C2E0E',
      botoes: '#E07B3B',
      particulas: 'Folhas de palha, estrelas do sertão',
    },
    microcopys: {
      contador: 'Tempo de parceria',
      galeria: 'Retratos do campo',
      playlist: 'Modão do casal',
      linhaDoTempo: 'Colheitas do nosso amor',
      flipCards: 'Cartas do campo',
      modoDestino: 'Parceria no campo',
      conquistas: 'Medalhas do campo',
    },
    ori: {
      aura: 'Luz quente de pôr do sol no campo',
      capa: 'Camisa xadrez com chapéu de palha',
      segura: 'Uma ferradura dourada de sorte',
      bau: ['Cartas manuscritas', 'Esporas', 'Fotos de fazenda vintage', 'Flores do campo'],
    },
    frases: {
      abertura: 'O sol tá baixando. E essa história merece ser contada com o pé na terra.',
      carta: 'Isso saiu do coração, igual modão que fica na cabeça pra sempre.',
      jogo: 'Laço certo. Cada memória que você colher é sua.',
      telaFinal: 'Amor raiz é assim: cresce devagar, mas nunca arranca.',
    },
    jogo: {
      personagem: 'Ori com chapéu de palha, camisa xadrez e laço na mão',
      cenario: [
        'Campo aberto ao entardecer — soja, milho, pôr do sol',
        'Fazenda — celeiro, animais, cerca de madeira',
        'Arena de rodeio — areia, torcida, holofotes noturnos',
      ],
      coletaveis: ['Ferraduras douradas', 'Espigas de milho', 'Laços', 'Estrelas do sertão'],
      obstaculos: ['Cercas', 'Pedras de campo', 'Poeira levantada', 'Animais no caminho'],
    },
  },

  fe: {
    id: 'fe',
    emoji: '🤍',
    nome: 'Fé & Propósito',
    paleta: {
      background: '#0B1E3D',
      textoPrincipal: '#FFFFFF',
      textoSecundario: '#F4C56A',
      cards: '#162D5B',
      botoes: '#D4AF37',
      particulas: 'Raios de luz suaves, pombas estilizadas',
    },
    microcopys: {
      contador: 'Tempo de graça',
      galeria: 'Retratos de gratidão',
      playlist: 'Louvores do casal',
      linhaDoTempo: 'Marcos da nossa fé',
      flipCards: 'Palavras guardadas',
      modoDestino: 'União abençoada',
      conquistas: 'Graças alcançadas',
    },
    ori: {
      aura: 'Luz radiante em branco e dourado irradiando do corpo',
      capa: 'Manto branco com detalhes em dourado',
      segura: 'Uma vela acesa ou pergaminho com versículo manuscrito',
      bau: ['Bíblia miniatura', 'Velas', 'Flores brancas', 'Versículos escritos à mão'],
    },
    frases: {
      abertura: 'Que bênção estar aqui. O que foi guardado para você agora pode ser aberto.',
      carta: 'Algumas palavras só saem quando o coração está cheio de gratidão.',
      jogo: 'Cada bênção revelada foi colocada aqui com propósito.',
      telaFinal: 'Essa história tem a marca de quem cuida. E sempre vai ter.',
    },
    jogo: {
      personagem: 'Ori com manto branco, sereno e luminoso',
      cenario: [
        'Jardim ao amanhecer — flores, luz suave, caminho de pedras',
        'Interior de templo iluminado — vitrais, velas, arquitetura',
        'Topo de montanha ao nascer do sol — horizonte infinito, luz dourada',
      ],
      coletaveis: ['Velas douradas', 'Corações de luz', 'Pombas', 'Flores'],
      obstaculos: ['Sombras estilizadas', 'Pedras no caminho', 'Ventos fortes', 'Névoa'],
    },
  },
}

export function getUniverso(id: string): ConfigUniverso | null {
  return UNIVERSOS[id as UniversoId] ?? null
}

export const UNIVERSO_IDS = Object.keys(UNIVERSOS) as UniversoId[]
