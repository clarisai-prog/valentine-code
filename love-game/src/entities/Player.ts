import Phaser from 'phaser'
import { InputManager } from '../managers/InputManager'
import { PLAYER } from '../config'

// Timer "grande": desabilita coyote/buffer até ser resetado (chão / novo aperto).
const CONSUMIDO = 99999

/**
 * Herói do Romantic Love Quest. Encapsula sprite + física + leitura de input, o
 * "feel" de pulo (F8: altura variável, coyote, buffer) e as animações por estado
 * (F11: idle/walk/jump). O corpo de física é menor que o frame (45x68) p/ colisão
 * justa, com o pé na base do frame.
 */
export class Player {
  readonly sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody
  private wasJumpHeld = false
  private coyoteTimer = CONSUMIDO
  private bufferTimer = CONSUMIDO

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly input: InputManager,
  ) {
    this.sprite = scene.physics.add.sprite(x, y, 'hero', 0)
    this.sprite.setCollideWorldBounds(true)
    // Corpo proporcional ao frame (≈46% larg × 64% alt), centrado e com o pé na base.
    // Derivar das dimensões do frame evita re-tunar a cada regeração da arte.
    const fw = this.sprite.width
    const fh = this.sprite.height
    const bw = Math.round(fw * 0.46)
    const bh = Math.round(fh * 0.64)
    this.sprite.body.setSize(bw, bh).setOffset(Math.round((fw - bw) / 2), fh - 2 - bh)
    this.sprite.play('hero-idle')
  }

  update(delta: number): void {
    const body = this.sprite.body
    const noChao = body.blocked.down

    if (this.input.left) {
      this.sprite.setVelocityX(-PLAYER.speed)
      this.sprite.setFlipX(true)
    } else if (this.input.right) {
      this.sprite.setVelocityX(PLAYER.speed)
      this.sprite.setFlipX(false)
    } else {
      this.sprite.setVelocityX(0)
    }

    // Coyote / buffer (F8)
    this.coyoteTimer = noChao ? 0 : this.coyoteTimer + delta
    const apertouAgora = this.input.jumpHeld && !this.wasJumpHeld
    this.bufferTimer = apertouAgora ? 0 : this.bufferTimer + delta

    if (this.bufferTimer <= PLAYER.bufferMs && this.coyoteTimer <= PLAYER.coyoteMs) {
      this.sprite.setVelocityY(PLAYER.jumpVelocity)
      this.bufferTimer = CONSUMIDO
      this.coyoteTimer = CONSUMIDO
    }

    const soltou = !this.input.jumpHeld && this.wasJumpHeld
    if (soltou && body.velocity.y < 0) {
      this.sprite.setVelocityY(body.velocity.y * PLAYER.jumpCut)
    }
    this.wasJumpHeld = this.input.jumpHeld

    // Animação por estado (F11)
    if (!noChao) this.sprite.play('hero-jump', true)
    else if (this.input.left || this.input.right) this.sprite.play('hero-walk', true)
    else this.sprite.play('hero-idle', true)
  }

  /** Trava o movimento horizontal (ex.: após a vitória). */
  stop(): void {
    this.sprite.setVelocityX(0)
    this.sprite.play('hero-idle', true)
  }

  /** Reposiciona o herói (respawn) e zera POR COMPLETO o estado (pose, ângulo, pulo). */
  reset(x: number, y: number): void {
    this.sprite.setPosition(x, y)
    this.sprite.setVelocity(0, 0)
    this.sprite.setAngle(0) // garante que não fique tombado
    this.sprite.body.setAllowGravity(true)
    this.sprite.play('hero-idle', true)
    this.coyoteTimer = CONSUMIDO
    this.bufferTimer = CONSUMIDO
    this.wasJumpHeld = false
  }
}
