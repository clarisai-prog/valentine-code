import Phaser from 'phaser'
import { InputManager } from '../managers/InputManager'

/**
 * Botões de toque (◀ ▶ ⤴) sobrepostos e fixos na tela (scrollFactor 0), que
 * alimentam o InputManager. F10 torna isto responsivo, esconde no desktop e
 * melhora a affordance (estados pressed). Por ora: sempre visível, posições fixas.
 */
export class VirtualControls {
  constructor(scene: Phaser.Scene, input: InputManager) {
    this.botao(scene, 70, 470, '◀', (v) => input.setTouch('left', v))
    this.botao(scene, 170, 470, '▶', (v) => input.setTouch('right', v))
    this.botao(scene, 890, 470, '⤴', (v) => input.setTouch('jump', v))
  }

  private botao(
    scene: Phaser.Scene,
    x: number,
    y: number,
    rotulo: string,
    set: (pressed: boolean) => void,
  ): void {
    const b = scene.add
      .circle(x, y, 38, 0xffffff, 0.22)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true })
    scene.add
      .text(x, y, rotulo, { fontFamily: 'monospace', fontSize: '28px', color: '#ffffff' })
      .setOrigin(0.5)
      .setScrollFactor(0)
    b.on('pointerdown', () => set(true))
    b.on('pointerup', () => set(false))
    b.on('pointerout', () => set(false))
  }
}
