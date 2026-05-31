import Phaser from 'phaser'
import { GAME } from '../config'

/**
 * Menu inicial. Além de dar identidade, o "toque para começar" gera o gesto de
 * usuário que os browsers exigem para liberar áudio/fullscreen (importante p/ F11).
 */
export class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu')
  }

  create(): void {
    const cx = GAME.width / 2

    this.add
      .text(cx, 210, 'Romantic Love Quest', {
        fontFamily: 'monospace',
        fontSize: '40px',
        color: '#ffffff',
      })
      .setStroke('#7a2350', 6)
      .setOrigin(0.5)

    this.add
      .text(cx, 300, 'Toque ou clique para começar', {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: '#ffffff',
        backgroundColor: '#00000066',
        padding: { x: 12, y: 8 },
      })
      .setOrigin(0.5)

    this.input.once('pointerdown', () => this.scene.start('Game'))
    this.input.keyboard?.once('keydown', () => this.scene.start('Game'))
  }
}
