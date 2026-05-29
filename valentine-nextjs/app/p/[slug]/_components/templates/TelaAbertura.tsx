'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'
import { UNIVERSOS } from '@/lib/universos/universos-dados'

interface Props {
  ctx: PresenteContext
}

export default function TelaAbertura({ ctx }: Props) {
  const config = UNIVERSOS[ctx.universo.principal as keyof typeof UNIVERSOS] ?? UNIVERSOS['viagem']

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        className="max-w-md space-y-6 z-10"
      >
        <span className="text-5xl">{config.emoji}</span>
        <h1
          className="text-3xl sm:text-4xl font-bold leading-tight"
          style={{ color: 'var(--color-text)', fontFamily: 'Dancing Script, cursive' }}
        >
          {config.frases.abertura.replace('{{nome}}', ctx.destinatario.nome)}
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          {ctx.carta.texto.slice(0, 160)}
          {ctx.carta.texto.length > 160 && '…'}
        </p>
        <div className="text-xs font-medium tracking-widest uppercase" style={{ color: 'var(--color-text-muted)' }}>
          De {ctx.criador.nome}
        </div>
      </motion.div>
    </section>
  )
}
