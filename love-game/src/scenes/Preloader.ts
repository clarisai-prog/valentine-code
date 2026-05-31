import Phaser from 'phaser'

/**
 * Preloader: carrega os assets do jogo. Por ora gera placeholders em runtime
 * (retângulos/círculos) e carrega o nível data-driven (JSON próprio). A F2 troca
 * os placeholders por um manifesto + atlas e uma barra de progresso real.
 */
export class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader')
  }

  preload(): void {
    this.criaPlaceholders()
    // Nível data-driven (F3): JSON próprio, validado por type guard no Game.
    this.load.json('level:fase1', 'levels/fase1.json')
  }

  create(): void {
    this.scene.start('MainMenu')
  }

  /** Texturas temporárias (substituídas pela arte real na F2/F11). */
  private criaPlaceholders(): void {
    const g = this.add.graphics()
    g.fillStyle(0xc94a8e, 1).fillRect(0, 0, 32, 48)
    g.generateTexture('heroi', 32, 48)
    g.clear()
    g.fillStyle(0x5a8b3a, 1).fillRect(0, 0, 64, 32)
    g.generateTexture('chao', 64, 32)
    g.clear()
    g.fillStyle(0xff5fa2, 1).fillCircle(12, 12, 12)
    g.generateTexture('moeda', 24, 24)
    g.clear()
    // Bandeira do Amor (objetivo): mastro + bandeirola.
    g.fillStyle(0x8a8a8a, 1).fillRect(13, 0, 6, 64)
    g.fillStyle(0xff3b6b, 1).fillRect(19, 4, 13, 16)
    g.generateTexture('bandeira', 32, 64)
    g.clear()
    // Nuvens — camada de parallax placeholder (tileável). Arte real entra na F11.
    g.fillStyle(0xffffff, 0.5)
    g.fillEllipse(60, 60, 90, 36)
    g.fillEllipse(120, 72, 70, 28)
    g.fillEllipse(205, 50, 96, 34)
    g.generateTexture('nuvens', 256, 120)
    g.destroy()
  }
}
