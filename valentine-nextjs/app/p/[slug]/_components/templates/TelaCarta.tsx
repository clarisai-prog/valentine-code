'use client'

import { motion } from 'framer-motion'
import TypewriterText from '@/components/shared/TypewriterText'
import type { PresenteContext } from '../../../../../lib/presente/context'
import { resolverTema } from '@/lib/tema'

interface Props {
  ctx: PresenteContext
}

export default function TelaCarta({ ctx }: Props) {
  const tema = resolverTema(ctx.universo?.principal)
  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
      style={{ backgroundColor: 'var(--color-surface-container)' }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
        className="w-full max-w-lg"
      >
        <div className="mb-8 text-center">
          <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--color-text-muted)' }}>
            {tema.frases.carta}
          </span>
        </div>

        <div
          className="rounded-2xl p-8 sm:p-10 space-y-6 text-center"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--ori-border)',
            boxShadow: '0 4px 24px rgba(91,46,62,0.06)',
          }}
        >
          <TypewriterText
            text={ctx.carta.texto}
            speed={30}
            className="text-base sm:text-lg leading-relaxed font-light"
          />

          <div className="pt-4 text-sm font-medium whitespace-pre-line" style={{ color: 'var(--color-text-muted)' }}>
            {ctx.carta.assinatura || `Com carinho,\n${ctx.criador.nome}`}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
