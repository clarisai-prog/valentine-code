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
  jumpVelocity: -620,
} as const
