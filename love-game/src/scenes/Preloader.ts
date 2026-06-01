import Phaser from 'phaser'
import { criarAnimacoes } from '../anims'
import { SpriteManifest } from '../types'

/**
 * Preloader: barra de progresso + carga dos assets reais (sheets/tiles/bg/UI) e do
 * nível data-driven. Ao terminar, registra as animações (F11) e vai pro MainMenu.
 */
export class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader')
  }

  preload(): void {
    this.barraDeProgresso()

    // Nível (em /levels) antes de fixar o path de assets.
    this.load.json('level:fase1', 'levels/fase1.json')

    this.load.setPath('assets')

    // Sprite-sheets pelo MANIFESTO (Boot já carregou): cada key vira um sheet com as
    // frameWidth/frameHeight que o process_art.py gerou. Inclui hero/coin/flag + os
    // reservados (enemy/heart). Assim regerar a arte nunca quebra o loader.
    const manifest = this.cache.json.get('sprites:manifest') as SpriteManifest | undefined
    for (const [key, meta] of Object.entries(manifest ?? {})) {
      this.load.spritesheet(key, `sprites/${key}.png`, {
        frameWidth: meta.frameWidth,
        frameHeight: meta.frameHeight,
      })
    }

    // Tiles do nível data-driven — referenciáveis por `texture` no JSON da fase.
    this.load.image('chao', 'sprites/tiles/chao.png')
    this.load.image('plataforma', 'sprites/tiles/plataforma.png')
    this.load.image('terra', 'sprites/tiles/terra.png')

    // Fundo + UI.
    this.load.image('bg-ceu', 'bg/ceu.png')
    this.load.image('bg-colinas', 'bg/colinas.png')
    this.load.image('bg-arbustos', 'bg/arbustos.png')
    this.load.image('logo', 'ui/logo.png')
    this.load.image('win', 'ui/win.png')
    this.load.image('btn-left', 'ui/btn_left.png')
    this.load.image('btn-right', 'ui/btn_right.png')
    this.load.image('btn-jump', 'ui/btn_jump.png')
  }

  create(): void {
    criarAnimacoes(this)
    this.scene.start('MainMenu')
  }

  private barraDeProgresso(): void {
    const cx = this.scale.width / 2
    const cy = this.scale.height / 2
    this.add.rectangle(cx, cy, 322, 18).setStrokeStyle(2, 0xffffff)
    const bar = this.add.rectangle(cx - 158, cy, 0, 12, 0xff5fa2).setOrigin(0, 0.5)
    this.load.on('progress', (p: number) => {
      bar.width = 316 * p
    })
  }
}
