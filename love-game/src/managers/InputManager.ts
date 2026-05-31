import Phaser from 'phaser'

/** Estado de toque, alimentado pelos VirtualControls (F10 estende). */
interface TouchState {
  left: boolean
  right: boolean
  jump: boolean
}

/**
 * Abstrai a entrada — teclado (setas/espaço) + toque — atrás de getters simples.
 * O Player NUNCA lê input direto: tudo passa por aqui. A F8 estende com
 * coyote/jump-buffer; a F10 estende o lado touch.
 */
export class InputManager {
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys
  private readonly touch: TouchState = { left: false, right: false, jump: false }

  constructor(scene: Phaser.Scene) {
    this.cursors = scene.input.keyboard!.createCursorKeys()
    // Multitouch: por padrão o Phaser ativa só 1 pointer de toque. Sem isto, não
    // dá pra segurar direção + pular ao mesmo tempo no mobile (o gesto core).
    scene.input.addPointer(2)
  }

  get left(): boolean {
    return this.cursors.left.isDown || this.touch.left
  }

  get right(): boolean {
    return this.cursors.right.isDown || this.touch.right
  }

  /** Pulo "segurado" — base para a altura variável da F8. */
  get jumpHeld(): boolean {
    return this.cursors.up.isDown || this.cursors.space.isDown || this.touch.jump
  }

  /** Chamado pelos VirtualControls quando um botão de toque é pressionado/solto. */
  setTouch(key: keyof TouchState, value: boolean): void {
    this.touch[key] = value
  }
}
