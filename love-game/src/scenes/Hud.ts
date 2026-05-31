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
    this.contador = this.add
      .text(16, 16, this.textoContador(0), {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#ffffff',
        backgroundColor: '#00000066',
        padding: { x: 10, y: 6 },
      })
      .setScrollFactor(0)

    this.onBus<MoedaColetadaPayload>(GameEvent.MoedaColetada, (p) => {
      this.contador.setText(this.textoContador(p.coletadas))
    })
  }

  private textoContador(coletadas: number): string {
    return `Moedas do Amor: ${coletadas}/${this.total}`
  }
}
