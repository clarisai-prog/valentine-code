import type { MomentoTipo } from '../presente/wizardData'

type StepId =
  | 'inicio' | 'momento' | 'destino' | 'universo' | 'historia'
  | 'cartas' | 'galeria' | 'playlist' | 'extras' | 'resumo' | 'checkout'

const REACOES_BASE: Record<StepId, string[]> = {
  inicio: [
    'Cada presente que nasce aqui começa com um nome. Deixa eu te ajudar a criar algo que ela(ele) nunca vai esquecer.',
    'Você está prestes a transformar memórias em magia. Vamos começar pelo começo: quem é você e quem é a pessoa especial?',
    'Olá! Sou o Ori, seu guia nessa jornada. Vamos criar juntos algo extraordinário para alguém muito especial.',
  ],
  momento: [
    'Entendi… então esse presente marca um momento muito especial. Me conta mais.',
    'Cada momento especial merece ser lembrado de um jeito único.',
    'Vamos começar pelo coração disso: qual é o momento que você quer celebrar?',
  ],
  destino: [
    'Agora quero conhecer a pessoa que vai receber essa experiência. Cada detalhe que você me conta, eu transformo em algo único para ela.',
    'Me conta mais sobre ela(ele)! Signo, apelido carinhoso... são detalhes pequenos que fazem uma diferença enorme.',
    'Quanto mais eu souber sobre a pessoa amada, mais especial fica a experiência que vamos criar juntos.',
  ],
  universo: [
    'Agora chegou a parte divertida! Qual universo captura melhor a essência de vocês dois?',
    'Cada universo cria uma experiência visual e emocional diferente. Escolha o que mais ressoa com a história de vocês.',
    'O universo que você escolher vai colorir cada canto da experiência com a personalidade de vocês.',
  ],
  historia: [
    'Agora me conta a história de vocês. É aqui que a magia acontece de verdade.',
    'Cada detalhe que você compartilha se torna parte da experiência. Quanto mais você me contar, mais especial fica.',
    'A história de como vocês se conheceram é única no mundo. Deixa eu guardar ela para sempre nessa experiência.',
  ],
  cartas: [
    'As palavras que você escreve aqui vão ficar guardadas para sempre. Não precisa ser perfeito — só precisa ser verdadeiro.',
    'Escrever para quem amamos é um dos atos mais corajosos e bonitos que existem. Estou aqui para te ajudar.',
    'Cada palavra sua é especial. Se precisar de inspiração, me peça uma sugestão — estou aqui para isso.',
  ],
  galeria: [
    'As fotos são a memória visual da história de vocês. Cada imagem que você adicionar vai ganhar vida na experiência.',
    'Selecione as fotos que contam a história de vocês — o primeiro encontro, as viagens, os momentos cotidianos que guardam magia.',
    'Cada foto vale mil palavras. E cada uma delas vai estar guardada aqui, para ela(ele) revisitar sempre que quiser.',
  ],
  playlist: [
    'A música é a memória mais poderosa que existe. Qual é a trilha sonora da história de vocês?',
    'Adicione as músicas que marcaram momentos especiais, que tocam quando vocês estão juntos, ou que simplesmente lembram dela(ele).',
    'Algumas músicas têm o poder de teleportar a gente de volta para um momento. Quais são as de vocês?',
  ],
  extras: [
    'Esses add-ons são experiências extras que tornam o presente ainda mais único e memorável.',
    'Cada add-on adiciona uma nova dimensão à experiência. Escolha o que mais combina com o que vocês vivem.',
    'Com esses extras, o presente vai de especial para inesquecível. Vale muito a pena considerar!',
  ],
  resumo: [
    'Olha só o que você criou! Está ficando incrível. Revise tudo e, quando estiver pronto, é hora de levar isso ao mundo.',
    'Você investiu tempo e carinho em cada detalhe desse presente. Tenho certeza que ela(ele) vai adorar.',
    'Quase lá! Confira tudo uma última vez. Cada detalhe que você adicionou vai tornar essa experiência inesquecível.',
  ],
  checkout: [
    'Você está a um passo de presentear alguém com algo verdadeiramente especial. Escolha o plano que melhor combina com o que você criou.',
    'Cada plano foi pensado para diferentes momentos e necessidades. Qual deles faz mais sentido para a história de vocês?',
    'Estamos quase lá! Depois do pagamento, você recebe o link do presente para compartilhar no momento perfeito.',
  ],
}

const REACOES_MOMENTO: Partial<Record<MomentoTipo, string>> = {
  pedido_especial: 'Entendi… então isso aqui precisa ser inesquecível. Vamos criar algo que ela(ele) nunca vai esquecer.',
  comemorar_data: 'Agora quero entender qual capítulo da história de vocês estamos celebrando.',
  outro: 'Às vezes os melhores presentes não precisam de uma data especial — eles criam a própria data especial.',
}

export function getOriReacao(step: StepId, momentoTipo?: MomentoTipo | ''): string {
  // Para steps relevantes, usa reação específica do momento
  if (momentoTipo && (step === 'historia' || step === 'resumo')) {
    const reacaoMomento = REACOES_MOMENTO[momentoTipo]
    if (reacaoMomento) return reacaoMomento
  }

  const lista = REACOES_BASE[step]
  // Rotação determinística baseada na hora (sem aleatoriedade pura)
  const idx = Math.floor(Date.now() / 60000) % lista.length
  return lista[idx]
}
