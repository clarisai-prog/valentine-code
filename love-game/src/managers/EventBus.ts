import Phaser from 'phaser'

/**
 * Canal único de comunicação Game ↔ Hud ↔ conquistas ↔ bridge.
 * Padrão EventBus do template-react-ts. É singleton: por isso os listeners de cena
 * DEVEM ser removidos no shutdown — use sempre `BaseScene.onBus()`, que faz isso.
 * (Conquistas e bridge são singletons de app — escutam o bus para sempre.)
 */
export enum GameEvent {
  MoedaColetada = 'moeda:coletada',
  Vitoria = 'jogo:vitoria',
  ConquistaDesbloqueada = 'conquista:desbloqueada',
}

export interface MoedaColetadaPayload {
  readonly coletadas: number
  readonly total: number
}

export interface ConquistaDesbloqueadaPayload {
  readonly id: string
}

export const bus = new Phaser.Events.EventEmitter()
