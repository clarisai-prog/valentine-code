'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'
import { resolverTema } from '@/lib/tema'

interface Props {
  ctx: PresenteContext
}

/**
 * Linha do tempo (4–12 marcos). Auto-gated: só renderiza com pelo menos 4
 * eventos (piso estético do template). Os eventos vêm do rascunho da IA editado
 * pelo criador (ver gerar-linha-do-tempo + editor do dashboard).
 */
export default function TelaLinhaTempo({ ctx }: Props) {
  const eventos = ctx.linhaTempo
  if (eventos.length < 4) return null
  const tema = resolverTema(ctx.universo?.principal)

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md"
      >
        <h2
          className="text-3xl font-bold text-center mb-10 leading-tight"
          style={{ color: 'var(--color-text)', fontFamily: tema.fonteTitulo }}
        >
          {tema.labels.linhaTempo}
        </h2>

        <div className="relative pl-8">
          <div
            className="absolute left-[11px] top-2 bottom-2 w-px"
            style={{ backgroundColor: 'var(--ori-border)' }}
          />
          <div className="flex flex-col gap-7">
            {eventos.map((ev, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="relative"
              >
                <div
                  className="absolute -left-8 top-0 w-[22px] h-[22px] rounded-full flex items-center justify-center text-xs"
                  style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--ori-border)' }}
                >
                  {ev.icone || '✦'}
                </div>
                {ev.data && (
                  <p className="text-xs mb-0.5" style={{ color: 'var(--color-text-muted)' }}>{ev.data}</p>
                )}
                <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{ev.titulo}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
