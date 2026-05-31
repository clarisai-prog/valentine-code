import Phaser from 'phaser'

/**
 * Boot: primeira cena. Carrega só o mínimo para a tela de loading (a barra real
 * entra na F2). Hoje não há assets de boot — segue direto para o Preloader.
 */
export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  create(): void {
    this.scene.start('Preloader')
  }
}
