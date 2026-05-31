import Phaser from 'phaser'
import { bus } from '../managers/EventBus'

/**
 * Cena base: centraliza a disciplina de cleanup (A2). Todo listener do EventBus
 * registrado via `onBus()` é removido automaticamente no `shutdown` desta cena —
 * evita memory leaks ao reiniciar/trocar cenas (Hud paralela, bridge, conquistas).
 */
export abstract class BaseScene extends Phaser.Scene {
  /** Registra um listener no bus e agenda sua remoção no shutdown desta cena. */
  protected onBus<T = unknown>(event: string, fn: (payload: T) => void): void {
    bus.on(event, fn, this)
    this.events.once('shutdown', () => bus.off(event, fn, this))
  }
}
