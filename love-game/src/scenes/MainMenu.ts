import Phaser from 'phaser'
import { GAME } from '../config'

/**
 * Menu inicial: fundo de colinas + logo da arte. O "toque para começar" gera o
 * gesto de usuário que os browsers exigem p/ liberar áudio/fullscreen (futuro).
 */
export class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu')
  }

  create(): void {
    const cx = GAME.width / 2

    this.add.image(cx, GAME.height / 2, 'bg-colinas').setDisplaySize(GAME.width, GAME.height)
    this.add.image(cx, 190, 'logo')

    this.add
      .text(cx, 380, 'Toque ou clique para começar', {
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
