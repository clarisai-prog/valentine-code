import Phaser from 'phaser'
import { InputManager } from '../managers/InputManager'
import { GAME } from '../config'

/**
 * Botões de toque (arte real ◀ ▶ ⤴), criados SÓ em dispositivos de toque — no
 * desktop o teclado basta. Fixos na tela (scrollFactor 0); o Scale.FIT escala.
 * Dão feedback ao toque (escala + alpha).
 */
export class VirtualControls {
  constructor(scene: Phaser.Scene, input: InputManager) {
    if (!scene.sys.game.device.input.touch) return

    const y = GAME.height - 72
    this.botao(scene, 84, y, 'btn-left', (v) => input.setTouch('left', v))
    this.botao(scene, 196, y, 'btn-right', (v) => input.setTouch('right', v))
    this.botao(scene, GAME.width - 84, y, 'btn-jump', (v) => input.setTouch('jump', v))
  }

  private botao(scene: Phaser.Scene, x: number, y: number, tex: string, set: (p: boolean) => void): void {
    const b = scene.add
      .image(x, y, tex)
      .setScrollFactor(0)
      .setDepth(100)
      .setInteractive({ useHandCursor: true })
    const press = (p: boolean): void => {
      set(p)
      b.setScale(p ? 1.12 : 1)
      b.setAlpha(p ? 0.85 : 1)
    }
    b.on('pointerdown', () => press(true))
    b.on('pointerup', () => press(false))
    b.on('pointerout', () => press(false))
  }
}
