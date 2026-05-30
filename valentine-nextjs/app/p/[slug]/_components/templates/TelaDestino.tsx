'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'
import { UNIVERSOS } from '@/lib/universos/universos-dados'

const SIGNO_EMOJI: Record<string, string> = {
  'Áries': '♈', 'Touro': '♉', 'Gêmeos': '♊', 'Câncer': '♋', 'Leão': '♌', 'Virgem': '♍',
  'Libra': '♎', 'Escorpião': '♏', 'Sagitário': '♐', 'Capricórnio': '♑', 'Aquário': '♒', 'Peixes': '♓',
}

/**
 * Modo Destino — medidor de compatibilidade do casal pelos signos, reskined por
 * universo (título de `UNIVERSOS[u].modoDestino`). Auto-gated: só renderiza
 * quando `ctx.extras.destino.ativo` (plano 2+ + módulo + 2 signos + resultado
 * gerado). O % vem com piso (70–98) e a leitura é sempre positiva.
 */
export default function TelaDestino({ ctx }: { ctx: PresenteContext }) {
  const d = ctx.extras.destino
  if (!d.ativo) return null

  const config = UNIVERSOS[ctx.universo.principal as keyof typeof UNIVERSOS] ?? UNIVERSOS['viagem']
  const titulo = config.microcopys?.modoDestino || 'Compatibilidade'
  const score = d.score ?? 70

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20 text-center"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md space-y-8"
      >
        <h2
          className="text-3xl font-bold leading-tight"
          style={{ color: 'var(--color-text)', fontFamily: 'Dancing Script, cursive' }}
        >
          {titulo}
        </h2>

        <div className="flex items-center justify-center gap-6">
          <div>
            <div className="text-5xl">{SIGNO_EMOJI[d.signoCriador ?? ''] ?? '✦'}</div>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>{d.signoCriador}</p>
          </div>
          <div className="text-2xl" style={{ color: 'var(--color-primary)' }}>♥</div>
          <div>
            <div className="text-5xl">{SIGNO_EMOJI[d.signoDestinatario ?? ''] ?? '✦'}</div>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>{d.signoDestinatario}</p>
          </div>
        </div>

        <div>
          <div className="text-4xl font-bold" style={{ color: 'var(--color-primary)' }}>{score}%</div>
          <div className="h-2 rounded-full mt-2 overflow-hidden" style={{ backgroundColor: 'var(--ori-border)' }}>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${score}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ backgroundColor: 'var(--color-primary)' }}
            />
          </div>
        </div>

        {d.leitura && (
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>{d.leitura}</p>
        )}
      </motion.div>
    </section>
  )
}
