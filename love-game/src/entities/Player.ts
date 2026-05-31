import Phaser from 'phaser'
import { InputManager } from '../managers/InputManager'
import { PLAYER } from '../config'

/**
 * Herói do Romantic Love Quest. Encapsula sprite + física + leitura de input.
 * O feel de pulo (altura variável, coyote time, jump buffer) entra AQUI na F8;
 * as animações por estado, na F11. Por ora: andar + pulo simples (só no chão).
 */
export class Player {
  readonly sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly input: InputManager,
  ) {
    this.sprite = scene.physics.add.sprite(x, y, 'heroi')
    this.sprite.setCollideWorldBounds(true)
  }

  update(): void {
    if (this.input.left) this.sprite.setVelocityX(-PLAYER.speed)
    else if (this.input.right) this.sprite.setVelocityX(PLAYER.speed)
    else this.sprite.setVelocityX(0)

    if (this.input.jumpHeld && this.sprite.body.blocked.down) {
      this.sprite.setVelocityY(PLAYER.jumpVelocity)
    }
  }

  /** Trava o movimento horizontal (ex.: após a vitória). */
  stop(): void {
    this.sprite.setVelocityX(0)
  }
}
