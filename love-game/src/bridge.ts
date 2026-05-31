import { bus, GameEvent, ConquistaDesbloqueadaPayload } from './managers/EventBus'
import { GameConfigQuery } from './types'

/** Mensagens que o jogo envia ao app pai (Espaço AmOri). */
export type MensagemJogo =
  | { readonly type: 'jogo:completo'; readonly linkHash: string | null }
  | { readonly type: 'jogo:conquista'; readonly id: string; readonly linkHash: string | null }

/**
 * Bridge: fala com o app pai por postMessage quando o jogo roda embutido num
 * <iframe>. Lê a config da query (?h=<link_hash>&u=<universo>) e encaminha os
 * eventos do EventBus (vitória, conquista) com targetOrigin EXPLÍCITO (nunca '*').
 * Singleton criado no main — vive com o app. A fiação do lado pai é o SPIKE (#8).
 */
export class Bridge {
  readonly config: GameConfigQuery
  private readonly parentOrigin: string

  constructor() {
    this.config = lerQuery()
    this.parentOrigin = import.meta.env.VITE_PARENT_ORIGIN ?? ''
    bus.on(GameEvent.Vitoria, this.enviarCompleto, this)
    bus.on(GameEvent.ConquistaDesbloqueada, this.aoConquista, this)
  }

  /** Avisa o pai que o jogo foi concluído (libera a experiência). */
  enviarCompleto(): void {
    this.enviar({ type: 'jogo:completo', linkHash: this.config.linkHash })
  }

  private aoConquista(p: ConquistaDesbloqueadaPayload): void {
    this.enviar({ type: 'jogo:conquista', id: p.id, linkHash: this.config.linkHash })
  }

  private enviar(msg: MensagemJogo): void {
    // Rodando solto (sem iframe) não há pai — no-op seguro.
    if (window.parent === window) {
      console.info('[bridge] standalone (sem app pai):', msg)
      return
    }
    if (!this.parentOrigin) {
      console.warn('[bridge] VITE_PARENT_ORIGIN ausente — mensagem não enviada:', msg)
      return
    }
    window.parent.postMessage(msg, this.parentOrigin)
  }
}

function lerQuery(): GameConfigQuery {
  const p = new URLSearchParams(window.location.search)
  return { linkHash: p.get('h'), universo: p.get('u') }
}
