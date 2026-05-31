import Phaser from 'phaser'
import { criarAnimacoes } from '../anims'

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

    // Sprites em uso (sheets → animações registradas em anims.ts).
    this.load.spritesheet('hero', 'sprites/hero.png', { frameWidth: 45, frameHeight: 68 })
    this.load.spritesheet('coin', 'sprites/coin.png', { frameWidth: 39, frameHeight: 34 })
    this.load.spritesheet('flag', 'sprites/flag.png', { frameWidth: 49, frameHeight: 84 })

    // Tiles do nível data-driven — referenciáveis por `texture` no JSON da fase.
    this.load.image('chao', 'sprites/tiles/chao.png')
    this.load.image('plataforma', 'sprites/tiles/plataforma.png')
    this.load.image('terra', 'sprites/tiles/terra.png')

    // Fundo + UI.
    this.load.image('bg-colinas', 'bg/colinas.png')
    this.load.image('logo', 'ui/logo.png')
    this.load.image('win', 'ui/win.png')
    this.load.image('btn-left', 'ui/btn_left.png')
    this.load.image('btn-right', 'ui/btn_right.png')
    this.load.image('btn-jump', 'ui/btn_jump.png')

    // Reservados p/ próximas fases (arte já pronta, ainda sem consumidor):
    // inimigos (entidade + IA), ícone de coração no HUD e a camada de arbustos
    // do parallax (F4 multi-camada). Carregados aqui p/ não recriar o pipeline depois.
    this.load.spritesheet('enemy', 'sprites/enemy.png', { frameWidth: 54, frameHeight: 48 })
    this.load.spritesheet('heart', 'sprites/heart.png', { frameWidth: 58, frameHeight: 28 })
    this.load.image('bg-arbustos', 'bg/arbustos.png')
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
