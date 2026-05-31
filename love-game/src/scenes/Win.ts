import Phaser from 'phaser'
import { GAME } from '../config'

/**
 * Win: tela de vitória. Na F5 o bridge dispara aqui (ou no evento `jogo:vitoria`)
 * o postMessage('jogo:completo') para o app pai liberar a experiência. Por ora,
 * só celebra.
 */
export class Win extends Phaser.Scene {
  constructor() {
    super('Win')
  }

  create(): void {
    this.add
      .text(GAME.width / 2, GAME.height / 2, 'Experiência liberada! 💗', {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: '#ffffff',
        backgroundColor: '#00000080',
        padding: { x: 16, y: 10 },
      })
      .setOrigin(0.5)
  }
}
