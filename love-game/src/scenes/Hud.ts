import Phaser from 'phaser'
import { BaseScene } from './BaseScene'
import { GameEvent, MoedaColetadaPayload } from '../managers/EventBus'

/**
 * Hud: cena de UI rodando em paralelo ao Game. Apenas apresentação — escuta o
 * EventBus e atualiza o contador. O total de moedas vem do nível (via init, data-
 * driven). Os listeners do bus são removidos no shutdown via BaseScene.onBus().
 */
export class Hud extends BaseScene {
  private contador!: Phaser.GameObjects.Text
  private total = 0

  constructor() {
    super('Hud')
  }

  /** Recebe o total de moedas do nível (passado pelo Game no launch). */
  init(data: { total?: number }): void {
    this.total = data.total ?? 0
  }

  create(): void {
    // Ícone da moeda-coração (frame 0 do sheet) + contador — comunica "colete os
    // corações" sem depender de texto/idioma. Fixo na tela (scrollFactor 0).
    this.add.image(28, 28, 'coin', 0).setScrollFactor(0).setScale(0.9)

    this.contador = this.add
      .text(50, 28, this.textoContador(0), {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: '#ffffff',
        stroke: '#7a2350',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)

    this.onBus<MoedaColetadaPayload>(GameEvent.MoedaColetada, (p) => {
      this.contador.setText(this.textoContador(p.coletadas))
    })
  }

  private textoContador(coletadas: number): string {
    return `${coletadas}/${this.total}`
  }
}
