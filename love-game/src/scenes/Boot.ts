import Phaser from 'phaser'

/**
 * Boot: primeira cena. Carrega só o mínimo para a tela de loading (a barra real
 * entra na F2). Hoje não há assets de boot — segue direto para o Preloader.
 */
export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  preload(): void {
    // Manifesto dos sprite-sheets (key + frameWidth/frameHeight, gerado pelo
    // process_art.py) — carregado ANTES de tudo p/ o Preloader enfileirar os sheets
    // já com as dimensões certas. Regerar a arte nunca mais quebra o loader.
    this.load.json('sprites:manifest', 'assets/sprites/manifest.json')
  }

  create(): void {
    this.scene.start('Preloader')
  }
}
