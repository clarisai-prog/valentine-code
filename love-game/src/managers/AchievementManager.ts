import { bus, GameEvent, MoedaColetadaPayload } from './EventBus'

const STORAGE_KEY = 'rlq:conquistas'

/**
 * AchievementManager: escuta o EventBus, desbloqueia conquistas conforme as moedas
 * são coletadas, persiste em localStorage e re-emite ConquistaDesbloqueada (que a
 * bridge encaminha ao app pai). Singleton criado no main — vive com o app.
 *
 * Por ora a conquista é genérica (a k-ésima moeda desbloqueia 'moeda-k'). As
 * conquistas reais — com id vindo do setup do presente — entram na integração.
 */
export class AchievementManager {
  private readonly desbloqueadas: Set<string>

  constructor() {
    this.desbloqueadas = new Set(this.carregar())
    bus.on(GameEvent.MoedaColetada, this.aoColetar, this)
  }

  private aoColetar(p: MoedaColetadaPayload): void {
    this.desbloquear(`moeda-${p.coletadas}`)
  }

  desbloquear(id: string): void {
    if (this.desbloqueadas.has(id)) return
    this.desbloqueadas.add(id)
    this.salvar()
    bus.emit(GameEvent.ConquistaDesbloqueada, { id })
  }

  lista(): ReadonlyArray<string> {
    return [...this.desbloqueadas]
  }

  private carregar(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
    } catch {
      return []
    }
  }

  private salvar(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.desbloqueadas]))
    } catch {
      // localStorage indisponível (modo privado/iframe restrito) — segue sem persistir.
    }
  }
}
