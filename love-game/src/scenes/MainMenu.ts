import Phaser from 'phaser'
import { GAME } from '../config'

/**
 * Menu inicial: fundo de colinas + logo da arte. O "toque para começar" gera o
 * gesto de usuário que os browsers exigem p/ liberar áudio/fullscreen (futuro).
 */
export class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu')
  }

  create(): void {
    const cx = GAME.width / 2

    this.add.image(cx, GAME.height / 2, 'bg-colinas').setDisplaySize(GAME.width, GAME.height)
    this.add.image(cx, 190, 'logo')

    const cta = this.add
      .text(cx, 380, 'Toque para começar', {
        fontFamily: 'monospace',
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#00000066',
        padding: { x: 14, y: 10 },
      })
      .setOrigin(0.5)
    // Pulsa p/ deixar claro que é o botão de começar.
    this.tweens.add({
      targets: cta,
      scale: { from: 1, to: 1.08 },
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    })

    // Começar no primeiro toque/clique/tecla. Flag simples evita disparo duplo.
    let iniciado = false
    const comecar = (): void => {
      if (iniciado) return
      iniciado = true
      this.scene.start('Game')
    }

    // 1) Input do Phaser (desktop + mobile).
    this.input.once('pointerdown', comecar)
    this.input.once('pointerup', comecar)
    this.input.keyboard?.once('keydown', comecar)

    // 2) Fallback no DOM: no iOS Safari o Phaser às vezes NÃO recebe o 1º toque.
    // Ouvir no window garante o "tap to start". Limpo no shutdown (caso comece via
    // teclado e nunca dispare aqui).
    const domStart = (): void => comecar()
    window.addEventListener('pointerup', domStart)
    window.addEventListener('touchend', domStart)
    window.addEventListener('click', domStart)
    this.events.once('shutdown', () => {
      window.removeEventListener('pointerup', domStart)
      window.removeEventListener('touchend', domStart)
      window.removeEventListener('click', domStart)
    })
  }
}
