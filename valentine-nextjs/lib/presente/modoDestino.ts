// Compatibilidade dos Signos — Além da Conta
// 78 pares únicos com lookup simétrico (Áries+Leão === Leão+Áries)
// Base: astrologia tradicional — elementos (Fogo/Terra/Ar/Água) + aspectos (trígono/sextil/quadratura/oposição/quincúncio)

export interface CompatibilidadeData {
  score: number           // % de conexão emocional (baseado em elemento + aspecto)
  energia: string         // resumo emocional curto (2 linhas)
  pontos_fortes: string[] // 3–5 pontos positivos
  desafios: string[]      // 2–3 pontos de atenção
  frase_energia: string   // frase única para "A energia de vocês"
  carta_universo: string  // mensagem poética do "universo"
}

const SIGN_ORDER = [
  "aries","touro","gemeos","cancer","leao","virgem",
  "libra","escorpiao","sagitario","capricornio","aquario","peixes"
]

/** Retorna compatibilidade para qualquer ordem de signos (simétrico) */
export function getCompatibilidade(s1: string, s2: string): CompatibilidadeData | null {
  const i1 = SIGN_ORDER.indexOf(s1)
  const i2 = SIGN_ORDER.indexOf(s2)
  if (i1 === -1 || i2 === -1) return null
  const key = i1 <= i2 ? `${s1}_${s2}` : `${s2}_${s1}`
  return COMPATIBILIDADE[key] ?? null
}

export const COMPATIBILIDADE: Record<string, CompatibilidadeData> = {

  // ══════════════════════════════
  // ÁRIES
  // ══════════════════════════════

  "aries_aries": {
    score: 75,
    energia: "Dois fogos no mesmo espaço. A paixão entre vocês é intensa e imediata — só precisa de espaço para respirar.",
    pontos_fortes: ["Paixão e intensidade", "Coragem compartilhada", "Entendimento mútuo instantâneo", "Energia incansável"],
    desafios: ["Conflito de egos", "Impulsividade em dobro", "Dificuldade em ceder"],
    frase_energia: "Dois guerreiros que aprenderam a lutar juntos, não um contra o outro.",
    carta_universo: "O universo raramente coloca dois guerreiros no mesmo caminho. Quando acontece, é para que um reconheça no outro a força que sempre carregou."
  },

  "aries_touro": {
    score: 42,
    energia: "Um vive em movimento; o outro, nas raízes. O segredo está em aprender que velocidade e solidez não precisam ser inimigas.",
    pontos_fortes: ["Complementaridade real", "Equilíbrio entre ação e estabilidade"],
    desafios: ["Ritmos opostos", "Impaciência de Áries vs teimosia de Touro", "Visões de futuro diferentes"],
    frase_energia: "O fogo e a terra raramente andam juntos — mas quando andam, constroem algo que dura.",
    carta_universo: "Nem tudo que começa devagar é menos intenso. O universo te convidou a aprender isso aqui."
  },

  "aries_gemeos": {
    score: 83,
    energia: "Fogo e Ar. A curiosidade de um alimenta a energia do outro — e os dois raramente ficam parados.",
    pontos_fortes: ["Química imediata", "Aventura e diversão constante", "Comunicação vibrante", "Estímulo mútuo"],
    desafios: ["Dispersão", "Falta de profundidade às vezes", "Dois muito impulsivos"],
    frase_energia: "Um pensa rápido. O outro age rápido. Juntos, parecem imparáveis.",
    carta_universo: "Algumas conexões chegam como vento — rápidas, vivas e impossíveis de segurar. O universo colocou vocês aqui para se acenderem."
  },

  "aries_cancer": {
    score: 45,
    energia: "Fogo e Água em tensão. O que um quer exteriorizar, o outro quer guardar. A conexão existe — mas exige tradução.",
    pontos_fortes: ["Proteção mútua", "Complemento emocional quando equilibrado"],
    desafios: ["Linguagens emocionais opostas", "Impulsividade vs sensibilidade", "Ritmos muito diferentes"],
    frase_energia: "O fogo protege. A água cura. O segredo é não apagar um ao outro.",
    carta_universo: "Às vezes a maior aprendizagem é amar no ritmo do outro — não no seu próprio."
  },

  "aries_leao": {
    score: 97,
    energia: "Fogo com Fogo. Uma química que aquece o ambiente só de existir. Dois que se reconhecem como iguais.",
    pontos_fortes: ["Paixão intensa", "Lealdade profunda", "Admiração mútua", "Aventura constante", "Confiança natural"],
    desafios: ["Conflito de egos", "Ambos querem liderar"],
    frase_energia: "Dois sóis no mesmo céu — e o universo ficou mais brilhante.",
    carta_universo: "Existem encontros que o destino planeja com décadas de antecedência. O de vocês foi um desses."
  },

  "aries_virgem": {
    score: 42,
    energia: "Impulso e análise. Um age antes de pensar; o outro pensa antes de agir. O equilíbrio entre os dois é o que os salva.",
    pontos_fortes: ["Complementaridade forte", "Um cria, o outro organiza"],
    desafios: ["Crítica excessiva de Virgem", "Espontaneidade vs perfeccionismo", "Velocidades muito diferentes"],
    frase_energia: "Opostos em tudo — e precisando exatamente do que o outro tem.",
    carta_universo: "O universo às vezes une dois mundos completamente diferentes para mostrar que o amor é maior que a lógica."
  },

  "aries_libra": {
    score: 85,
    energia: "Fogo e Ar em polos opostos que se completam. Um age; o outro pondera. Juntos, chegam mais longe do que sozinhos.",
    pontos_fortes: ["Atração magnética", "Equilíbrio natural", "Complementaridade de forças", "Amor pela aventura"],
    desafios: ["Impulsividade vs indecisão", "Ritmos diferentes"],
    frase_energia: "Opostos que se atraem — e que, no fundo, são feitos um para o outro.",
    carta_universo: "O que você não tem, o outro carrega. E o universo foi muito preciso nisso."
  },

  "aries_escorpiao": {
    score: 48,
    energia: "Fogo e Água em alta tensão. A intensidade de ambos pode criar magia ou tempestade — raramente algo no meio.",
    pontos_fortes: ["Magnetismo intenso", "Paixão profunda"],
    desafios: ["Controle vs liberdade", "Ciúmes explosivos", "Nenhum cede facilmente"],
    frase_energia: "Uma história que marca para sempre — de um jeito ou de outro.",
    carta_universo: "Nem todos os encontros são fáceis. Alguns são grandes, intensos e transformadores — e isso já vale tudo."
  },

  "aries_sagitario": {
    score: 93,
    energia: "Fogo com Fogo. Dois aventureiros que se encontraram para explorar o mundo — e um ao outro.",
    pontos_fortes: ["Liberdade mútua", "Aventura compartilhada", "Riso fácil", "Paixão constante", "Entusiasmo em dobro"],
    desafios: ["Ambos impulsivos", "Comprometimento pode ser desafio", "Fuga da rotina"],
    frase_energia: "Um casal feito de movimento, risadas e pôr do sol em estradas que ninguém mais conhece.",
    carta_universo: "O universo criou vocês com o mesmo material: fogo, velocidade e a coragem de ir além."
  },

  "aries_capricornio": {
    score: 47,
    energia: "A coragem de um e a determinação do outro. Diferentes no ritmo, mas unidos pela vontade de construir algo que valha.",
    pontos_fortes: ["Ambição compartilhada", "Complementaridade entre ousadia e planejamento"],
    desafios: ["Impaciência vs cautela", "Espontaneidade vs controle", "Foco em objetivos diferentes"],
    frase_energia: "Diferentes no tempo — mas com o mesmo destino.",
    carta_universo: "O universo une quem age com quem planeja porque, juntos, chegam mais longe do que sozinhos."
  },

  "aries_aquario": {
    score: 82,
    energia: "Fogo e Ar com visão de futuro. Um pioneiro e um idealista que se encontraram antes do mundo estar pronto.",
    pontos_fortes: ["Liberdade valorizada", "Inovação natural", "Estímulo intelectual", "Aventura e ideias"],
    desafios: ["Aquário muito racional às vezes", "Áries muito impulsivo", "Falta de ancoragem emocional"],
    frase_energia: "Juntos, inventam o que o mundo ainda não imaginou.",
    carta_universo: "Alguns encontros chegam antes do tempo certo — e é exatamente por isso que transformam tudo."
  },

  "aries_peixes": {
    score: 52,
    energia: "Fogo e Água. A coragem de um encontra a sensibilidade do outro — e ambos saem diferentes desse encontro.",
    pontos_fortes: ["Complemento emocional", "Proteção e cuidado mútuos"],
    desafios: ["Ritmos muito diferentes", "Áries rápido demais para Peixes", "Comunicação emocional oposta"],
    frase_energia: "O guerreiro encontrou o sonhador. E os dois aprenderam a respirar diferente.",
    carta_universo: "O universo sabia que um precisava da força do outro — mesmo que nenhum dos dois entendesse isso no começo."
  },

  // ══════════════════════════════
  // TOURO
  // ══════════════════════════════

  "touro_touro": {
    score: 77,
    energia: "Duas raízes no mesmo solo. Uma relação construída devagar, com cuidado — e que dura muito mais que as outras.",
    pontos_fortes: ["Estabilidade profunda", "Lealdade total", "Conforto mútuo", "Valores compartilhados"],
    desafios: ["Teimosia em dobro", "Resistência à mudança", "Estagnação possível"],
    frase_energia: "Dois que escolheram ficar — e isso já é raro.",
    carta_universo: "O universo criou dois que sabem que as melhores coisas crescem devagar. E vocês se encontraram."
  },

  "touro_gemeos": {
    score: 40,
    energia: "Um busca raiz; o outro, movimento. A tensão entre ficar e explorar é real — mas pode ser atravessada com amor.",
    pontos_fortes: ["Complementaridade de perspectivas"],
    desafios: ["Necessidades opostas", "Touro quer constância, Gêmeos quer novidade", "Confiança pode ser difícil"],
    frase_energia: "Um aprende a soltar. O outro aprende a ficar.",
    carta_universo: "Às vezes o destino une dois mundos que precisavam se conhecer — mesmo que o caminho seja tortuoso."
  },

  "touro_cancer": {
    score: 90,
    energia: "Terra e Água. Uma combinação que nutre. Vocês se cuidam de formas diferentes, mas com a mesma profundidade.",
    pontos_fortes: ["Cuidado e carinho naturais", "Segurança emocional profunda", "Lar construído junto", "Lealdade intensa", "Conexão duradoura"],
    desafios: ["Ambos podem ser possessivos", "Teimosos à sua maneira"],
    frase_energia: "Um lar construído com cuidado, silêncio e amor que não precisa de palavras.",
    carta_universo: "Algumas histórias não são feitas de aventura — são feitas de presença. E a de vocês é uma delas."
  },

  "touro_leao": {
    score: 52,
    energia: "Terra e Fogo. Ambos são fortes, leais e teimosos. A beleza está em aprender a admirar o que o outro é sem querer mudá-lo.",
    pontos_fortes: ["Lealdade intensa", "Paixão quando equilibrado", "Força de caráter compartilhada"],
    desafios: ["Teimosia de ambos", "Estilos de amor diferentes", "Egos que competem"],
    frase_energia: "Dois que sabem o que valem — e que precisam aprender a valorizar o outro também.",
    carta_universo: "O universo não une os fracos. Essa história foi construída com duas forças que escolheram se respeitar."
  },

  "touro_virgem": {
    score: 92,
    energia: "Terra com Terra. Uma conexão que cresce devagar, com raízes profundas e frutos que duram.",
    pontos_fortes: ["Valores alinhados", "Confiança total", "Parceria prática e emocional", "Lealdade profunda", "Comunicação honesta"],
    desafios: ["Excesso de crítica mútua", "Rotina pode virar estagnação"],
    frase_energia: "Dois que constroem juntos — e que sabem que o real é melhor que o perfeito.",
    carta_universo: "O universo criou dois que valorizam o mesmo: o real, o construído, o permanente. E vocês se encontraram."
  },

  "touro_libra": {
    score: 43,
    energia: "Terra e Ar. Ambos amam o belo e o harmonioso — mas buscam isso de formas muito diferentes.",
    pontos_fortes: ["Amor compartilhado pela arte e beleza", "Romantismo natural"],
    desafios: ["Touro quer segurança, Libra quer equilíbrio social", "Ritmos diferentes", "Indecisão de Libra frustra Touro"],
    frase_energia: "Dois amantes da beleza que precisam aprender a língua um do outro.",
    carta_universo: "O universo às vezes nos coloca ao lado de quem nos faz querer o que ainda não sabíamos que queríamos."
  },

  "touro_escorpiao": {
    score: 88,
    energia: "Terra e Água em oposição magnética. Uma atração profunda, quase inevitável — como se já se conhecessem antes.",
    pontos_fortes: ["Magnetismo intenso", "Lealdade total", "Profundidade emocional", "Paixão duradoura"],
    desafios: ["Possessividade de ambos", "Poder e controle", "Emoções reprimidas que explodem"],
    frase_energia: "Opostos que se completam com uma intensidade que poucos entendem.",
    carta_universo: "Algumas histórias têm peso. Têm raiz. Têm profundidade. A de vocês é assim — e o universo sabia disso."
  },

  "touro_sagitario": {
    score: 35,
    energia: "Um quer construir um lar; o outro quer explorar o horizonte. A diferença é real — e precisa de muito amor para ser atravessada.",
    pontos_fortes: ["Aprendizado mútuo profundo"],
    desafios: ["Necessidades opostas", "Touro quer permanência, Sagitário quer liberdade", "Valores fundamentalmente diferentes"],
    frase_energia: "O que um carrega com as mãos, o outro carrega nos pés.",
    carta_universo: "O universo às vezes nos coloca diante do nosso maior oposto — não para destruir, mas para expandir."
  },

  "touro_capricornio": {
    score: 98,
    energia: "Terra com Terra. A combinação mais sólida do zodíaco. Dois que se entendem sem precisar de muitas palavras.",
    pontos_fortes: ["Confiança absoluta", "Objetivos compartilhados", "Estabilidade e segurança", "Lealdade inquebrável", "Visão de futuro alinhada"],
    desafios: ["Rigidez", "Falta de espontaneidade", "Trabalho pode dominar o amor"],
    frase_energia: "Construíram juntos o que outros só sonham — e chamam isso de amor.",
    carta_universo: "O universo não dá aos dois o que cada um sozinho já teria. Ele deu a vocês algo maior: um ao outro."
  },

  "touro_aquario": {
    score: 40,
    energia: "Terra e Ar em mundos paralelos. Touro olha para o chão; Aquário olha para o futuro. A beleza está em aprender a ver com os olhos do outro.",
    pontos_fortes: ["Aprendizado e expansão mútua"],
    desafios: ["Touro quer rotina, Aquário quer inovação", "Estilos emocionais opostos", "Necessidade de independência vs segurança"],
    frase_energia: "Um aprende a sonhar. O outro aprende a construir.",
    carta_universo: "Às vezes o destino coloca dois mundos juntos — e os dois saem maiores do que eram antes."
  },

  "touro_peixes": {
    score: 88,
    energia: "Terra e Água. Touro dá o chão firme que Peixes precisa. Peixes traz a profundidade que Touro secretamente deseja.",
    pontos_fortes: ["Cuidado genuíno", "Segurança emocional", "Complementaridade natural", "Romantismo profundo"],
    desafios: ["Peixes irreal demais às vezes", "Touro rígido demais às vezes", "Comunicação emocional diferente"],
    frase_energia: "O sonhador encontrou quem o segura de volta à terra — com carinho.",
    carta_universo: "O universo uniu quem flutua com quem fica. E nos dois, algo floresceu."
  },

  // ══════════════════════════════
  // GÊMEOS
  // ══════════════════════════════

  "gemeos_gemeos": {
    score: 76,
    energia: "Duas mentes em diálogo constante. Uma relação vibrante, intelectual — nunca entediante.",
    pontos_fortes: ["Comunicação fluida", "Curiosidade compartilhada", "Leveza e humor", "Liberdade valorizada"],
    desafios: ["Inconstância em dobro", "Profundidade emocional pode faltar", "Comprometimento pode assustar"],
    frase_energia: "Duas histórias que se entrelaçam e nunca terminam.",
    carta_universo: "O universo criou dois que precisam de alguém que os acompanhe na velocidade do pensamento. E vocês se encontraram."
  },

  "gemeos_cancer": {
    score: 50,
    energia: "Ar e Água. A leveza de um às vezes não alcança a profundidade do outro — mas quando alcança, cria algo especial.",
    pontos_fortes: ["Complemento emocional", "Um traz leveza, o outro traz profundidade"],
    desafios: ["Comunicação emocional oposta", "Gêmeos muito racional para Câncer", "Sensibilidades diferentes"],
    frase_energia: "O vento aprende a tocar a água com mais delicadeza.",
    carta_universo: "O universo colocou dois mundos juntos — e os dois encontraram palavras que não tinham antes."
  },

  "gemeos_leao": {
    score: 82,
    energia: "Ar e Fogo. Gêmeos dá as ideias; Leão dá a grandeza. Juntos, fazem muito barulho — no bom sentido.",
    pontos_fortes: ["Química natural", "Estímulo intelectual", "Charme compartilhado", "Diversão constante"],
    desafios: ["Leão muito dramático às vezes", "Gêmeos inconstante às vezes", "Atenção dividida"],
    frase_energia: "Um ilumina a mente. O outro ilumina o ambiente.",
    carta_universo: "Alguns encontros chegam como festa — e transformam tudo ao redor. O de vocês foi assim."
  },

  "gemeos_virgem": {
    score: 52,
    energia: "Dois signos de Mercúrio, mas com linguagens diferentes. Um voa; o outro analisa o solo. A comunicação os une — se usada bem.",
    pontos_fortes: ["Comunicação intensa", "Inteligência compartilhada"],
    desafios: ["Gêmeos superficial demais para Virgem", "Crítica de Virgem frustra Gêmeos", "Detalhes vs visão geral"],
    frase_energia: "Dois lados de uma mesma moeda inteligente.",
    carta_universo: "O universo os uniu para que um aprenda a pousar e o outro aprenda a voar um pouco mais."
  },

  "gemeos_libra": {
    score: 90,
    energia: "Ar com Ar. Uma conexão que flui — palavras, ideias, beleza e liberdade compartilhadas sem esforço.",
    pontos_fortes: ["Comunicação sem esforço", "Harmonia social", "Beleza valorizada", "Liberdade respeitada", "Amizade profunda"],
    desafios: ["Fuga de conflito em dobro", "Decisões difíceis demais para ambos"],
    frase_energia: "Dois que se entendem antes de terminar a frase.",
    carta_universo: "O universo criou dois que precisam de harmonia — e quando se encontram, criam exatamente isso."
  },

  "gemeos_escorpiao": {
    score: 45,
    energia: "Ar e Água em tensão. Gêmeos vive na superfície das ideias; Escorpião vive nas profundezas do sentir. O encontro é intenso — e desafiador.",
    pontos_fortes: ["Fascínio mútuo", "Profundidade inesperada quando funciona"],
    desafios: ["Desconfiança de Escorpião", "Leveza de Gêmeos parece superficialidade", "Mundos emocionais opostos"],
    frase_energia: "O mais difícil não foi se atrair — foi se entender.",
    carta_universo: "O universo os colocou juntos para expandir. E ambos saíram maiores desse encontro."
  },

  "gemeos_sagitario": {
    score: 80,
    energia: "Ar e Fogo em oposição fascinante. Dois que adoram aprender, explorar e nunca ficar parados.",
    pontos_fortes: ["Curiosidade compartilhada", "Aventura intelectual", "Liberdade mútua", "Humor e leveza"],
    desafios: ["Comprometimento pode assustar ambos", "Duas energias dispersas", "Ninguém quer ceder"],
    frase_energia: "Dois que vivem de perguntas — e se tornaram a resposta um do outro.",
    carta_universo: "O universo criou dois exploradores e os colocou no mesmo mapa. O que encontraram foi um ao outro."
  },

  "gemeos_capricornio": {
    score: 42,
    energia: "Ar e Terra. Gêmeos voa em ideias; Capricórnio constrói passo a passo. O respeito mútuo é o que os une.",
    pontos_fortes: ["Complementaridade prática", "Um sonha, o outro executa"],
    desafios: ["Ritmos muito diferentes", "Capricórnio muito sério para Gêmeos", "Leveza vs seriedade"],
    frase_energia: "As ideias de um encontraram as mãos do outro.",
    carta_universo: "Às vezes o destino une o voo com o chão — e o que nasce disso é algo que nenhum dos dois esperava."
  },

  "gemeos_aquario": {
    score: 90,
    energia: "Ar com Ar. Dois que pensam além do tempo — e que se encontraram no mesmo futuro.",
    pontos_fortes: ["Conexão intelectual profunda", "Liberdade absoluta", "Inovação compartilhada", "Amizade antes de tudo", "Respeito mútuo"],
    desafios: ["Distância emocional", "Fuga do sentimento", "Independência pode virar distância"],
    frase_energia: "Dois que entenderam que pensar juntos já é uma forma de amor.",
    carta_universo: "O universo criou dois para mudar o mundo — e os colocou no mesmo caminho para que não se sentissem sozinhos nessa."
  },

  "gemeos_peixes": {
    score: 52,
    energia: "Ar e Água. Um vive na mente; o outro, no coração. Quando se encontram no meio, o encontro é poético.",
    pontos_fortes: ["Criatividade compartilhada", "Imaginação rica", "Sensibilidade artística"],
    desafios: ["Gêmeos racional demais às vezes", "Peixes emocional demais às vezes", "Comunicação com ruídos"],
    frase_energia: "A mente e o sonho que aprenderam a conversar.",
    carta_universo: "O universo uniu o que pensa com o que sente — e no encontro dos dois, nasceu algo bonito."
  },

  // ══════════════════════════════
  // CÂNCER
  // ══════════════════════════════

  "cancer_cancer": {
    score: 77,
    energia: "Dois oceanos. Uma profundidade emocional que poucos casais conhecem — com o cuidado e a intensidade que isso traz.",
    pontos_fortes: ["Empatia total", "Cuidado profundo", "Segurança emocional", "Amor incondicional"],
    desafios: ["Oscilações emocionais em dobro", "Dificuldade em se confrontar", "Ressentimentos acumulados"],
    frase_energia: "Dois que se entendem no silêncio — e isso é tudo.",
    carta_universo: "O universo criou dois que sabem cuidar. E quando se encontram, criam o lar mais seguro que existe."
  },

  "cancer_leao": {
    score: 50,
    energia: "Água e Fogo. Câncer cuida nas sombras; Leão brilha na luz. Quando um aprende o idioma do outro, o amor acontece.",
    pontos_fortes: ["Cuidado mútuo", "Lealdade profunda"],
    desafios: ["Estilos de amor diferentes", "Leão quer admiração pública, Câncer quer intimidade", "Sensibilidades diferentes"],
    frase_energia: "Um brilha para o mundo. O outro brilha para o outro.",
    carta_universo: "O universo os uniu para que um aprenda que amor também se mostra — e o outro que amor também se protege."
  },

  "cancer_virgem": {
    score: 82,
    energia: "Água e Terra. Um cuida com as palavras; o outro, com os atos. Juntos, fazem o amor parecer simples.",
    pontos_fortes: ["Cuidado prático e emocional", "Confiança construída devagar", "Parceria profunda", "Lealdade total"],
    desafios: ["Crítica de Virgem magoa Câncer", "Excesso de preocupação dos dois"],
    frase_energia: "Dois que constroem o amor no dia a dia — e não precisam de grandes gestos.",
    carta_universo: "O universo uniu quem cuida com quem serve. E o amor que criaram é do tipo que dura."
  },

  "cancer_libra": {
    score: 48,
    energia: "Água e Ar em busca de equilíbrio. Ambos querem harmonia — mas chegam lá por caminhos muito diferentes.",
    pontos_fortes: ["Intenção compartilhada de amor e paz", "Romantismo natural"],
    desafios: ["Câncer emocional demais para Libra", "Libra indeciso demais para Câncer", "Necessidades diferentes"],
    frase_energia: "Os dois queriam o mesmo — só não sabiam como pedir.",
    carta_universo: "O destino os colocou juntos não apesar das diferenças, mas por causa delas."
  },

  "cancer_escorpiao": {
    score: 92,
    energia: "Água com Água. Uma das conexões mais profundas do zodíaco. Vocês se entendem onde outros não chegam.",
    pontos_fortes: ["Conexão emocional profundíssima", "Lealdade inabalável", "Intuição mútua", "Amor intenso e transformador", "Segurança emocional total"],
    desafios: ["Ciúmes intenso", "Emoções difíceis de soltar", "Oscilações podem ser avassaladoras"],
    frase_energia: "Duas profundezas que se encontraram — e nunca mais foram as mesmas.",
    carta_universo: "Talvez vocês ainda não saibam, mas algumas histórias começam muito antes do primeiro encontro. A de vocês é assim."
  },

  "cancer_sagitario": {
    score: 42,
    energia: "Água e Fogo em mundos opostos. Um quer o lar; o outro quer o horizonte. O amor existe — mas exige muito dos dois.",
    pontos_fortes: ["Aprendizado mútuo", "Câncer expande, Sagitário aprende a sentir"],
    desafios: ["Necessidades opostas", "Câncer quer segurança, Sagitário quer liberdade", "Difícil de sustentar a longo prazo"],
    frase_energia: "Um aprendeu a viajar. O outro aprendeu a voltar.",
    carta_universo: "O universo às vezes coloca dois mundos juntos — para que ambos se expandam."
  },

  "cancer_capricornio": {
    score: 83,
    energia: "Água e Terra em oposição complementar. Câncer traz o amor; Capricórnio traz a estrutura. Juntos, constroem algo real.",
    pontos_fortes: ["Complementaridade perfeita", "Família como prioridade", "Lealdade e cuidado", "Construção de futuro juntos"],
    desafios: ["Capricórnio muito frio às vezes", "Câncer muito emocional às vezes", "Equilíbrio trabalho-afeto"],
    frase_energia: "Um trouxe o amor. O outro trouxe a estrutura. E criaram um lar.",
    carta_universo: "O universo sabia: o coração de um precisava dos braços do outro para se sentir em casa."
  },

  "cancer_aquario": {
    score: 30,
    energia: "Água e Ar em mundos paralelos. Câncer sente profundamente; Aquário pensa profundamente. Raramente se encontram no mesmo espaço.",
    pontos_fortes: ["Crescimento e aprendizado mútuo"],
    desafios: ["Linguagens emocionais opostas", "Aquário muito frio para Câncer", "Câncer muito intenso para Aquário", "Necessidades fundamentalmente diferentes"],
    frase_energia: "Dois que se admiram de longe — e aprendem que nem toda admiração vira amor.",
    carta_universo: "O universo os colocou juntos para que cada um visse o que ainda não conhecia em si mesmo."
  },

  "cancer_peixes": {
    score: 95,
    energia: "Água com Água. Uma das combinações mais românticas e profundas do zodíaco. Vocês se falam sem palavras.",
    pontos_fortes: ["Empatia total", "Romance profundo", "Amor incondicional", "Criatividade e sensibilidade", "Intuição compartilhada"],
    desafios: ["Os dois muito sensíveis às vezes", "Fuga da realidade", "Dificuldade em resolver conflitos práticos"],
    frase_energia: "Dois oceanos que se encontraram — e criaram o mar mais bonito.",
    carta_universo: "O universo criou dois que sentem o que outros só veem. E quando se encontraram, nada mais precisou ser explicado."
  },

  // ══════════════════════════════
  // LEÃO
  // ══════════════════════════════

  "leao_leao": {
    score: 76,
    energia: "Dois sóis. A luminosidade entre vocês é impossível de ignorar — e o desafio é dividir o palco com amor.",
    pontos_fortes: ["Paixão intensa", "Lealdade profunda", "Generosidade compartilhada", "Vida social rica"],
    desafios: ["Ego em dobro", "Competição velada", "Ambos precisam ser o centro"],
    frase_energia: "Dois que brilham — e aprenderam que a luz de um não apaga a do outro.",
    carta_universo: "O universo não costuma colocar dois sóis no mesmo céu. Quando coloca, é para algo especial."
  },

  "leao_virgem": {
    score: 48,
    energia: "Fogo e Terra. Leão quer aplausos; Virgem quer eficiência. A admiração mútua existe — mas precisa ser cultivada.",
    pontos_fortes: ["Complementaridade entre visão e execução", "Lealdade compartilhada"],
    desafios: ["Crítica de Virgem magoa Leão", "Leão exuberante demais para Virgem", "Expressão emocional oposta"],
    frase_energia: "Um sonha em grande. O outro constrói os detalhes.",
    carta_universo: "O universo os uniu para que o grande e o preciso aprendessem a se valorizar."
  },

  "leao_libra": {
    score: 85,
    energia: "Fogo e Ar. Dois que amam beleza, harmonia e o melhor que a vida tem a oferecer. E que encontraram isso um no outro.",
    pontos_fortes: ["Química natural", "Amor pela beleza e arte", "Harmonia social", "Romance e charme", "Admiração mútua"],
    desafios: ["Leão dramático demais às vezes", "Libra indeciso demais às vezes"],
    frase_energia: "Um trouxe a grandeza. O outro trouxe a beleza. E criaram algo lindo.",
    carta_universo: "O destino os colocou juntos porque o universo também gosta do que é bonito."
  },

  "leao_escorpiao": {
    score: 52,
    energia: "Fogo e Água. Dois dos signos mais intensos do zodíaco. A atração é real — e o conflito também.",
    pontos_fortes: ["Magnetismo poderoso", "Paixão intensa", "Lealdade profunda"],
    desafios: ["Poder e controle", "Ciúmes e possessividade", "Nenhum cede facilmente"],
    frase_energia: "Uma história que nunca é fácil — mas que nunca é esquecida.",
    carta_universo: "O universo não prometeu que seria simples. Prometeu que seria real. E foi."
  },

  "leao_sagitario": {
    score: 95,
    energia: "Fogo com Fogo. Dois espíritos livres que se encontraram e descobriram que a liberdade é melhor compartilhada.",
    pontos_fortes: ["Aventura e entusiasmo", "Paixão constante", "Riso e leveza", "Generosidade mútua", "Amor pela vida"],
    desafios: ["Comprometimento às vezes difícil", "Excesso de dramatismo", "Dois focados em si mesmos"],
    frase_energia: "Dois que escolheram viver em grande — e se tornaram a maior aventura um do outro.",
    carta_universo: "O universo colocou dois que amam a vida juntos — para que vissem que a melhor parte dela é um ao outro."
  },

  "leao_capricornio": {
    score: 45,
    energia: "Fogo e Terra. Leão quer brilho; Capricórnio quer solidez. Mundos diferentes, mas com o respeito certo, funcionam.",
    pontos_fortes: ["Ambição compartilhada", "Força de caráter de ambos"],
    desafios: ["Leão muito extravagante para Capricórnio", "Capricórnio muito sério para Leão", "Estilos de vida opostos"],
    frase_energia: "O brilho encontrou a solidez — e juntos, fizeram algo impossível de ignorar.",
    carta_universo: "O universo os uniu para que um aprendesse que o ouro precisa ser trabalhado — e o outro que o trabalho pode brilhar."
  },

  "leao_aquario": {
    score: 78,
    energia: "Fogo e Ar em oposição fascinante. Leão quer ser único; Aquário quer ser livre. Ambos entendem a necessidade do outro.",
    pontos_fortes: ["Magnetismo de opostos", "Individualidade respeitada", "Criatividade compartilhada", "Admiração mútua"],
    desafios: ["Leão muito egocêntrico às vezes", "Aquário muito distante às vezes", "Calor vs frieza emocional"],
    frase_energia: "O coração encontrou a visão — e os dois ficaram maiores.",
    carta_universo: "O universo criou dois que se complementam onde o outro não chega — e isso, no fim, é o que se chama de amor."
  },

  "leao_peixes": {
    score: 48,
    energia: "Fogo e Água. Leão ilumina; Peixes sonha. A conexão é poética — mas precisa de muito cuidado para não se perder.",
    pontos_fortes: ["Criatividade compartilhada", "Generosidade mútua"],
    desafios: ["Leão muito intenso para a sensibilidade de Peixes", "Peixes etéreo demais para Leão", "Expectativas diferentes"],
    frase_energia: "A luz encontrou o sonho — e por um momento, tudo foi possível.",
    carta_universo: "O universo às vezes une dois poetas sem que nenhum dos dois saiba que é poeta."
  },

  // ══════════════════════════════
  // VIRGEM
  // ══════════════════════════════

  "virgem_virgem": {
    score: 75,
    energia: "Dois que constroem com cuidado. Uma relação honesta, funcional e mais profunda do que parece de fora.",
    pontos_fortes: ["Comunicação direta", "Confiança construída", "Parceria real", "Cuidado com os detalhes"],
    desafios: ["Crítica mútua excessiva", "Autocrítica que vira conflito", "Perfeccionismo em dobro"],
    frase_energia: "Dois que sabem que o amor é algo que se constrói todos os dias.",
    carta_universo: "O universo criou dois que entendem que as coisas boas levam tempo — e que se encontraram."
  },

  "virgem_libra": {
    score: 48,
    energia: "Terra e Ar. Virgem busca a verdade; Libra busca o equilíbrio. O caminho é diferente — mas a intenção é a mesma.",
    pontos_fortes: ["Elegância compartilhada", "Amor pela qualidade"],
    desafios: ["Virgem direta demais para Libra", "Libra indeciso demais para Virgem", "Perfeccionismo vs harmonia"],
    frase_energia: "Dois que querem o melhor — e aprendem que o melhor está no outro.",
    carta_universo: "O universo os uniu porque os dois sabem que o que é bom, vale a pena."
  },

  "virgem_escorpiao": {
    score: 85,
    energia: "Terra e Água. Dois que observam antes de agir. Uma conexão que cresce nas camadas mais profundas.",
    pontos_fortes: ["Confiança profunda", "Inteligência compartilhada", "Lealdade total", "Comprometimento real", "Percepção aguçada de ambos"],
    desafios: ["Crítica de Virgem + rancor de Escorpião", "Intensidade pode ser demais"],
    frase_energia: "Dois que veem o que os outros não veem — inclusive um no outro.",
    carta_universo: "O universo une os que sabem que profundidade não se encontra na superfície. E vocês sabem disso."
  },

  "virgem_sagitario": {
    score: 48,
    energia: "Terra e Fogo. Virgem analisa cada passo; Sagitário pula de cabeça. A beleza está no que cada um aprende com o outro.",
    pontos_fortes: ["Crescimento mútuo", "Complementaridade real"],
    desafios: ["Ritmos opostos", "Virgem crítico demais para Sagitário", "Sagitário impulsivo demais para Virgem"],
    frase_energia: "Um aprendeu a soltar. O outro aprendeu a aterrissar.",
    carta_universo: "O universo os colocou juntos porque os dois tinham algo que o outro precisava encontrar."
  },

  "virgem_capricornio": {
    score: 92,
    energia: "Terra com Terra. Uma parceria sólida, leal e construída com cuidado real. O amor aqui tem raízes.",
    pontos_fortes: ["Confiança profunda", "Ambição alinhada", "Lealdade inabalável", "Parceria real e duradoura", "Valores compartilhados"],
    desafios: ["Excesso de seriedade", "Crítica e autocrítica", "Trabalho pode dominar a vida a dois"],
    frase_energia: "Construíram junto o que outros passam a vida procurando.",
    carta_universo: "O universo criou dois que sabem o valor do que é construído devagar — e que se encontraram."
  },

  "virgem_aquario": {
    score: 42,
    energia: "Terra e Ar. Virgem pensa nos detalhes; Aquário pensa no sistema todo. Quando a diferença é respeitada, se admiram.",
    pontos_fortes: ["Inteligência compartilhada", "Crescimento intelectual"],
    desafios: ["Virgem muito meticuloso para Aquário", "Aquário muito abstrato para Virgem", "Dificuldade emocional para ambos"],
    frase_energia: "Dois que pensam de formas completamente diferentes — e aprendem com isso.",
    carta_universo: "O universo os colocou juntos para expandir o que cada um entendia por lógica."
  },

  "virgem_peixes": {
    score: 80,
    energia: "Terra e Água em oposição gentil. Virgem cuida com a razão; Peixes cuida com o coração. Juntos, têm tudo.",
    pontos_fortes: ["Complementaridade perfeita", "Cuidado mútuo e profundo", "Equilíbrio entre razão e sentimento", "Dedicação genuína"],
    desafios: ["Virgem crítico demais para a sensibilidade de Peixes", "Peixes irreal demais para o pragmatismo de Virgem"],
    frase_energia: "A razão e o sonho que aprenderam a se completar.",
    carta_universo: "O universo sabia: um precisava do chão do outro para florescer. E foi isso que aconteceu."
  },

  // ══════════════════════════════
  // LIBRA
  // ══════════════════════════════

  "libra_libra": {
    score: 75,
    energia: "Dois que buscam harmonia. Uma relação bonita, equilibrada — que precisa aprender a enfrentar o que não é perfeito.",
    pontos_fortes: ["Harmonia natural", "Beleza valorizada", "Romance intenso", "Comunicação suave"],
    desafios: ["Indecisão em dobro", "Fuga de conflito", "Falta de profundidade às vezes"],
    frase_energia: "Dois que criaram o amor mais bonito — e aprenderam que o real também é bonito.",
    carta_universo: "O universo criou dois que sabem fazer o amor ser leve. E isso, raramente, é fácil de encontrar."
  },

  "libra_escorpiao": {
    score: 50,
    energia: "Ar e Água. Libra quer harmonia; Escorpião quer profundidade. A conexão existe, mas os mundos são muito diferentes.",
    pontos_fortes: ["Fascínio mútuo", "Complemento entre leveza e profundidade"],
    desafios: ["Escorpião intenso demais para Libra", "Libra superficial demais para Escorpião", "Necessidades opostas"],
    frase_energia: "Um trouxe a luz. O outro trouxe a profundidade.",
    carta_universo: "O universo os colocou juntos para que um aprendesse a sentir mais fundo — e o outro a respirar mais leve."
  },

  "libra_sagitario": {
    score: 82,
    energia: "Ar e Fogo. Dois que amam a liberdade, a beleza e as grandes ideias. Uma conexão leve e estimulante.",
    pontos_fortes: ["Liberdade valorizada", "Aventura compartilhada", "Otimismo mútuo", "Comunicação rica"],
    desafios: ["Comprometimento pode assustar ambos", "Instabilidade emocional", "Fuga da rotina"],
    frase_energia: "Dois que escolheram a vida ampla — e um ao outro dentro dela.",
    carta_universo: "O universo criou dois espíritos que precisam de espaço para amar. E cada um encontrou esse espaço no outro."
  },

  "libra_capricornio": {
    score: 52,
    energia: "Ar e Terra. Libra quer beleza e harmonia; Capricórnio quer estrutura e conquista. O respeito é o que os mantém.",
    pontos_fortes: ["Ambição compartilhada", "Elegância de ambos"],
    desafios: ["Capricórnio sério demais para Libra", "Libra social demais para Capricórnio", "Expressão afetiva diferente"],
    frase_energia: "A beleza encontrou a solidez — e os dois ficaram mais ricos.",
    carta_universo: "O universo os colocou juntos para que um aprendesse que há beleza na estrutura — e o outro que há solidez no belo."
  },

  "libra_aquario": {
    score: 90,
    energia: "Ar com Ar. Dois que valorizam a liberdade, a mente e o amor sem sufocamento.",
    pontos_fortes: ["Liberdade respeitada", "Conexão intelectual", "Amizade antes de tudo", "Amor leve e moderno", "Harmonia natural"],
    desafios: ["Distância emocional", "Nenhum quer ser o mais apegado"],
    frase_energia: "Dois que se amam sem prender — e encontraram o amor mais livre que existe.",
    carta_universo: "O universo criou dois que sabem que amor real não prende — e quando se encontraram, entenderam isso juntos."
  },

  "libra_peixes": {
    score: 45,
    energia: "Ar e Água. Ambos sonhadores, românticos e sensíveis — mas com formas de amar muito diferentes.",
    pontos_fortes: ["Romantismo compartilhado", "Sensibilidade estética"],
    desafios: ["Ambos evitam conflito", "Nenhum confronta o problema", "Mundo muito irreal às vezes"],
    frase_energia: "Dois românticos que se encontraram — e criaram o amor mais bonito do imaginário.",
    carta_universo: "O universo os uniu pela mesma língua: a do coração. O resto eles aprenderam juntos."
  },

  // ══════════════════════════════
  // ESCORPIÃO
  // ══════════════════════════════

  "escorpiao_escorpiao": {
    score: 77,
    energia: "Duas profundezas. Uma relação que vai além do que qualquer outro poderia entender. Intensa, leal e transformadora.",
    pontos_fortes: ["Lealdade absoluta", "Profundidade emocional total", "Entendimento intuitivo", "Paixão duradoura"],
    desafios: ["Poder e controle", "Ciúmes em dobro", "Dificuldade de perdoar"],
    frase_energia: "Dois que viram o fundo um do outro — e escolheram ficar.",
    carta_universo: "O universo une dois Escorpiões com cuidado. Quando acontece, é porque são fortes o suficiente para suportar a própria profundidade."
  },

  "escorpiao_sagitario": {
    score: 48,
    energia: "Água e Fogo. Escorpião quer a alma do outro; Sagitário quer a liberdade. A tensão é real — e fascinante.",
    pontos_fortes: ["Atração intensa", "Aprendizado mútuo profundo"],
    desafios: ["Possessividade vs liberdade", "Escorpião muito intenso para Sagitário", "Sagitário muito livre para Escorpião"],
    frase_energia: "Um queria a profundidade. O outro queria o horizonte. E os dois encontraram algo que não esperavam.",
    carta_universo: "O universo colocou o oceano na frente do aventureiro — e nenhum dos dois foi o mesmo depois."
  },

  "escorpiao_capricornio": {
    score: 87,
    energia: "Água e Terra. Dois dos signos mais determinados do zodíaco. Uma parceria construída com seriedade e profundidade real.",
    pontos_fortes: ["Ambição compartilhada", "Lealdade profunda", "Confiança construída", "Determinação mútua", "Parceria de longo prazo"],
    desafios: ["Ambos muito fechados emocionalmente", "Controle e poder", "Abertura emocional é difícil"],
    frase_energia: "Dois que constroem na profundidade — e criam algo que dura para sempre.",
    carta_universo: "O universo escolheu dois que sabem o valor da profundidade. E quando se encontraram, criaram uma base inabalável."
  },

  "escorpiao_aquario": {
    score: 45,
    energia: "Água e Ar em tensão filosófica. Escorpião quer a alma; Aquário quer a mente. O encontro é intenso — e desafiador.",
    pontos_fortes: ["Fascinação mútua", "Inteligência de ambos"],
    desafios: ["Escorpião muito intenso para Aquário", "Aquário muito frio para Escorpião", "Necessidades emocionais opostas"],
    frase_energia: "Dois que se fascinam — e que raramente se entendem completamente.",
    carta_universo: "O universo os colocou juntos para expandir o que cada um chamava de profundidade."
  },

  "escorpiao_peixes": {
    score: 93,
    energia: "Água com Água. Uma das conexões mais profundas e místicas do zodíaco. Vocês se sentem sem precisar de palavras.",
    pontos_fortes: ["Conexão quase telepática", "Amor transformador", "Profundidade emocional inigualável", "Lealdade total", "Intuição compartilhada"],
    desafios: ["Os dois muito intensos às vezes", "Emoções que se amplificam", "Difícil de se ancorar na realidade"],
    frase_energia: "Dois que mergulharam um no outro — e encontraram o oceano.",
    carta_universo: "O universo criou dois que sentem o que os outros só imaginam. E quando se encontraram, nenhum dos dois precisou mais de explicação."
  },

  // ══════════════════════════════
  // SAGITÁRIO
  // ══════════════════════════════

  "sagitario_sagitario": {
    score: 75,
    energia: "Dois aventureiros. Uma relação vibrante, livre e cheia de horizonte — que precisa aprender a ancorar.",
    pontos_fortes: ["Liberdade mútua", "Aventura constante", "Otimismo compartilhado", "Humor e leveza"],
    desafios: ["Comprometimento difícil", "Fuga da profundidade emocional", "Dois focados no horizonte, não um no outro"],
    frase_energia: "Dois que escolheram o mesmo caminho — e descobriram que já não queriam caminhar sozinhos.",
    carta_universo: "O universo criou dois que amam a liberdade — e que encontraram um no outro a única pessoa com quem quiseram ficar."
  },

  "sagitario_capricornio": {
    score: 42,
    energia: "Fogo e Terra. Um voa para o futuro; o outro constrói o presente. A tensão é real — mas o respeito mútuo pode muito.",
    pontos_fortes: ["Complementaridade entre sonho e execução"],
    desafios: ["Sagitário livre demais para Capricórnio", "Capricórnio sério demais para Sagitário", "Necessidades de vida opostas"],
    frase_energia: "Um mostrou o horizonte. O outro mostrou o caminho.",
    carta_universo: "O universo os uniu para que um aprendesse que é possível voar com os pés no chão — e o outro que construir também é uma aventura."
  },

  "sagitario_aquario": {
    score: 83,
    energia: "Fogo e Ar. Dois que vivem pelo futuro, pelas ideias e pela liberdade. Uma conexão que respira.",
    pontos_fortes: ["Liberdade absoluta", "Visão de futuro compartilhada", "Amizade profunda", "Aventura intelectual", "Respeito mútuo"],
    desafios: ["Os dois muito independentes", "Profundidade emocional pode faltar", "Comprometimento tardio"],
    frase_energia: "Dois que inventaram o futuro — e se colocaram nele juntos.",
    carta_universo: "O universo criou dois para mudar o que existe. E quando se encontraram, o possível ficou maior."
  },

  "sagitario_peixes": {
    score: 48,
    energia: "Fogo e Água. Sagitário vive no movimento; Peixes vive no sentimento. A conexão existe — mas precisa de paciência dos dois.",
    pontos_fortes: ["Criatividade compartilhada", "Espiritualidade e filosofia", "Generosidade mútua"],
    desafios: ["Sagitário impulsivo demais para Peixes", "Peixes emocional demais para Sagitário", "Ritmos muito diferentes"],
    frase_energia: "A aventura encontrou o sonho — e os dois foram longe.",
    carta_universo: "O universo os colocou juntos porque os dois precisavam ver o mundo com outros olhos."
  },

  // ══════════════════════════════
  // CAPRICÓRNIO
  // ══════════════════════════════

  "capricornio_capricornio": {
    score: 76,
    energia: "Dois construtores. Uma relação séria, leal e construída com intenção real — mais rica do que parece de fora.",
    pontos_fortes: ["Ambição compartilhada", "Lealdade absoluta", "Valores alinhados", "Parceria de vida"],
    desafios: ["Rigidez em dobro", "Falta de espontaneidade", "Trabalho domina a vida a dois"],
    frase_energia: "Dois que constroem o que os outros só imaginam — juntos.",
    carta_universo: "O universo criou dois que sabem que as coisas mais valiosas se constroem devagar. E vocês se encontraram."
  },

  "capricornio_aquario": {
    score: 47,
    energia: "Terra e Ar. Capricórnio constrói com o que existe; Aquário quebra o que existe para criar o novo. O encontro é instigante.",
    pontos_fortes: ["Crescimento intelectual mútuo", "Admiração pela inteligência um do outro"],
    desafios: ["Capricórnio conservador demais para Aquário", "Aquário rebelde demais para Capricórnio", "Visões de futuro muito diferentes"],
    frase_energia: "Um preserva. O outro renova. E juntos, criaram algo novo.",
    carta_universo: "O universo une o construtor com o revolucionário quando precisa que algo mude de dentro para fora."
  },

  "capricornio_peixes": {
    score: 82,
    energia: "Terra e Água. Capricórnio dá a estrutura; Peixes dá a profundidade. Juntos, constroem um amor completo.",
    pontos_fortes: ["Complementaridade real", "Cuidado e estrutura", "Lealdade mútua", "Equilíbrio entre razão e sentimento"],
    desafios: ["Capricórnio frio demais para a sensibilidade de Peixes", "Peixes irreal demais às vezes"],
    frase_energia: "A estrutura encontrou a alma — e o amor ganhou raízes e asas.",
    carta_universo: "O universo criou dois que se completam onde o outro não chega. E juntos, foram inteiros."
  },

  // ══════════════════════════════
  // AQUÁRIO
  // ══════════════════════════════

  "aquario_aquario": {
    score: 75,
    energia: "Duas mentes que pensam além. Uma relação de amizade, respeito e amor que não precisa de rótulos.",
    pontos_fortes: ["Liberdade total", "Conexão intelectual profunda", "Respeito mútuo", "Amizade como base"],
    desafios: ["Distância emocional", "Os dois fogem do sentimento", "Intimidade pode ser difícil"],
    frase_energia: "Dois que reinventaram o amor — do jeito deles.",
    carta_universo: "O universo criou dois que vivem fora do padrão. E quando se encontraram, criaram o amor mais original que existe."
  },

  "aquario_peixes": {
    score: 50,
    energia: "Ar e Água. Aquário vive nas ideias; Peixes vive nos sentimentos. O encontro é delicado — mas pode ser bonito.",
    pontos_fortes: ["Criatividade compartilhada", "Abertura para o diferente"],
    desafios: ["Aquário frio demais para Peixes", "Peixes emocional demais para Aquário", "Linguagens do amor muito diferentes"],
    frase_energia: "O pensamento encontrou o sentimento — e os dois ficaram mais completos.",
    carta_universo: "O universo os colocou juntos para que um aprendesse a sentir mais — e o outro a pensar menos."
  },

  // ══════════════════════════════
  // PEIXES
  // ══════════════════════════════

  "peixes_peixes": {
    score: 77,
    energia: "Dois sonhadores. Uma relação profunda, poética e cheia de amor — que precisa aprender a ter chão.",
    pontos_fortes: ["Empatia infinita", "Romance profundo", "Conexão espiritual", "Amor incondicional"],
    desafios: ["Os dois fogem da realidade", "Dificuldade de resolver problemas práticos", "Emoções amplificadas"],
    frase_energia: "Dois que criaram o amor mais bonito que existe — e que aprenderam a ancorá-lo.",
    carta_universo: "O universo criou dois sonhadores e os colocou juntos. O que construíram foi um sonho com raízes."
  }
}
