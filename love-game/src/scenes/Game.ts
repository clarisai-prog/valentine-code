import Phaser from 'phaser'
import { BaseScene } from './BaseScene'
import { Player } from '../entities/Player'
import { InputManager } from '../managers/InputManager'
import { VirtualControls } from '../ui/VirtualControls'
import { Parallax } from '../world/parallax'
import { bus, GameEvent, MoedaColetadaPayload } from '../managers/EventBus'
import { buildLevel, isLevelData } from '../level/loadLevel'
import { GAME } from '../config'
import { Vec2 } from '../types'

/**
 * Game: carrega o nível (JSON validado), monta Player + colisões + câmera, e cuida
 * do respawn (F9): cair num buraco volta ao último checkpoint com fade gentil — é
 * presente, não tem "Game Over". Objetivo = tocar a Bandeira do Amor após coletar
 * todas as moedas (cada uma vira conquista na F5).
 */
export class Game extends BaseScene {
  private player!: Player
  private inputManager!: InputManager
  private parallax!: Parallax
  private moedas = 0
  private total = 0
  private venceu = false
  private dica?: Phaser.GameObjects.Text

  // Respawn / checkpoints (F9)
  private worldHeight = 0
  private checkpoints: ReadonlyArray<Vec2> = []
  private respawnPoint: Vec2 = { x: 0, y: 0 }
  private respawning = false

  constructor() {
    super('Game')
  }

  create(): void {
    this.venceu = false
    this.moedas = 0
    this.dica = undefined
    this.respawning = false

    const raw: unknown = this.cache.json.get('level:fase1')
    if (!isLevelData(raw)) {
      throw new Error('[Game] LevelData inválido para "level:fase1".')
    }
    const level = buildLevel(this, raw)
    this.total = level.total
    this.worldHeight = raw.world.height
    this.checkpoints = raw.checkpoints ?? []
    this.respawnPoint = raw.spawn

    // Fundo em parallax (colinas da arte real).
    this.parallax = new Parallax(this, [
      { texture: 'bg-colinas', scrollFactor: 0.25, y: 0, height: GAME.height, depth: -20 },
    ])
    // Leve escurecimento atrás do gameplay: faz herói/moedas/plataformas saltarem
    // do fundo lush e suaviza a emenda de repetição do parallax (clareza, Miyamoto).
    this.add
      .rectangle(0, 0, GAME.width, GAME.height, 0x0a1430, 0.16)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-15)

    // Hud paralela — recebe o total de moedas deste nível (data-driven).
    this.scene.launch('Hud', { total: this.total })

    this.inputManager = new InputManager(this)
    this.player = new Player(this, raw.spawn.x, raw.spawn.y, this.inputManager)
    this.physics.add.collider(this.player.sprite, level.plataformas)

    // Câmera: mundo maior que a tela, segue o player com lerp + deadzone suaves.
    this.cameras.main.setBounds(0, 0, raw.world.width, raw.world.height)
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1)
    this.cameras.main.setDeadzone(120, 80)

    this.physics.add.overlap(this.player.sprite, level.moedas, (_player, moeda) => {
      ;(moeda as Phaser.GameObjects.GameObject).destroy()
      this.moedas += 1
      const payload: MoedaColetadaPayload = { coletadas: this.moedas, total: this.total }
      bus.emit(GameEvent.MoedaColetada, payload)
    })

    // Bandeira do Amor = objetivo, mas só libera depois de coletar todas as moedas.
    this.physics.add.overlap(this.player.sprite, level.flag, () => this.tentaVitoria())

    new VirtualControls(this, this.inputManager)
  }

  /** Tocar a bandeira: vence se coletou tudo; senão, mostra uma dica gentil. */
  private tentaVitoria(): void {
    if (this.venceu) return
    if (this.moedas >= this.total) this.vitoria()
    else this.mostraDicaFaltam()
  }

  private mostraDicaFaltam(): void {
    if (this.dica) return // já há uma dica na tela — não empilha
    const faltam = this.total - this.moedas
    const nome = faltam === 1 ? 'Moeda do Amor' : 'Moedas do Amor'
    this.dica = this.add
      .text(GAME.width / 2, 120, `Faltam ${faltam} ${nome} 💗`, {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: '#ffffff',
        backgroundColor: '#00000080',
        padding: { x: 14, y: 8 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
    this.tweens.add({
      targets: this.dica,
      alpha: { from: 1, to: 0 },
      delay: 900,
      duration: 600,
      onComplete: () => {
        this.dica?.destroy()
        this.dica = undefined
      },
    })
  }

  private vitoria(): void {
    if (this.venceu) return
    this.venceu = true
    bus.emit(GameEvent.Vitoria) // F5: bridge.enviarCompleto() escuta aqui
    this.scene.stop('Hud')
    this.scene.start('Win')
  }

  /** Avança o ponto de respawn conforme o player passa por cada checkpoint. */
  private atualizaCheckpoint(): void {
    const px = this.player.sprite.x
    for (const cp of this.checkpoints) {
      if (px >= cp.x && cp.x > this.respawnPoint.x) this.respawnPoint = cp
    }
  }

  /** Caiu num buraco (abaixo do mundo) → respawn gentil no último checkpoint. */
  private verificaQueda(): void {
    if (this.respawning) return
    if (this.player.sprite.y <= this.worldHeight + 48) return
    this.respawning = true
    const cam = this.cameras.main
    cam.fade(180, 0, 0, 0)
    cam.once('camerafadeoutcomplete', () => {
      this.player.reset(this.respawnPoint.x, this.respawnPoint.y)
      cam.fadeIn(180, 0, 0, 0)
      this.respawning = false
    })
  }

  update(_time: number, delta: number): void {
    this.parallax.update(this)
    if (this.venceu) {
      this.player.stop()
      return
    }
    if (this.respawning) return
    this.player.update(delta)
    this.atualizaCheckpoint()
    this.verificaQueda()
  }
}
