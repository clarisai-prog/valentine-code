import Phaser from 'phaser'

export interface ParallaxLayerConfig {
  /** Key da textura (deve ser tileável na horizontal). */
  readonly texture: string
  /** Fator de scroll: 0 = fixo, 1 = junto com o mundo. Menor = mais "longe". */
  readonly scrollFactor: number
  /** Y do topo da camada (default 0). */
  readonly y?: number
  /** Altura da camada (default = altura da tela). */
  readonly height?: number
  /** Profundidade no z (default -10, atrás do gameplay). */
  readonly depth?: number
}

/**
 * Fundo em camadas com parallax. Cada camada é um `tileSprite` fixo no viewport
 * (scrollFactor 0 no objeto); o efeito vem de rolar o `tilePositionX` conforme a
 * câmera — técnica padrão e barata p/ profundidade no mobile. Hoje recebe 1 camada
 * placeholder (nuvens); as camadas reais (céu/colinas/arbustos/flores) entram quando
 * a arte de fundo chegar — basta passar mais configs aqui, sem mexer no resto.
 */
export class Parallax {
  private readonly layers: Array<{
    readonly sprite: Phaser.GameObjects.TileSprite
    readonly factor: number
  }> = []

  constructor(scene: Phaser.Scene, configs: ReadonlyArray<ParallaxLayerConfig>) {
    for (const cfg of configs) {
      const sprite = scene.add
        .tileSprite(0, cfg.y ?? 0, scene.scale.width, cfg.height ?? scene.scale.height, cfg.texture)
        .setOrigin(0, 0)
        .setScrollFactor(0) // o objeto fica fixo; o parallax vem do tilePositionX
        .setDepth(cfg.depth ?? -10)
      this.layers.push({ sprite, factor: cfg.scrollFactor })
    }
  }

  /** Chamar no update da cena: rola cada camada conforme o scroll da câmera. */
  update(scene: Phaser.Scene): void {
    const camX = scene.cameras.main.scrollX
    for (const { sprite, factor } of this.layers) {
      sprite.tilePositionX = camX * factor
    }
  }
}
