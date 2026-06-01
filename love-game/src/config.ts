// Constantes globais de tuning do jogo. O schema de nível (LevelData) e os tipos
// do contrato vivem em types.ts; o total de moedas agora é por-nível (vem do
// LevelData). Aqui ficam só os números globais de gameplay (sem "magic numbers").

export const GAME = {
  width: 960,
  height: 540,
  gravityY: 1200,
} as const

export const PLAYER = {
  speed: 220,
  jumpVelocity: -660, // ar suficiente p/ alcançar os poleiros altos (passar embaixo + pular em cima)
  // Feel de pulo (F8):
  coyoteMs: 100, // janela p/ pular logo após sair da borda
  bufferMs: 120, // janela p/ registrar o pulo apertado antes de tocar o chão
  jumpCut: 0.4, // ao soltar o botão subindo, multiplica a velocidade (altura variável)
} as const
