import Phaser from 'phaser'
import { GAME } from '../config'

/**
 * Win: tela de vitória da arte ("Experiência Liberada" + "Abrir Presente"). O
 * postMessage de conclusão já saiu no evento Vitoria (bridge/F5); aqui é a
 * celebração visual.
 */
export class Win extends Phaser.Scene {
  constructor() {
    super('Win')
  }

  create(): void {
    const cx = GAME.width / 2
    const cy = GAME.height / 2
    this.add.image(cx, cy, 'bg-colinas').setDisplaySize(GAME.width, GAME.height)
    this.add.image(cx, cy, 'win')
  }
}
