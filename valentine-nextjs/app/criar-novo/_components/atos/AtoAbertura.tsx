'use client'

// Ato 0 — Abertura. Tela de entrada da narrativa: a tipografia é a protagonista.
// "Algumas histórias merecem ser guardadas para sempre." + um único CTA.

import { motion, useReducedMotion } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1] as const

export default function AtoAbertura({ onNext }: { onNext: () => void }) {
  const reduce = useReducedMotion()
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0 } : { duration: 0.9, ease: EASE, delay },
  })

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
      <motion.p {...fade(0)} className="text-[11px] uppercase tracking-[0.32em] mb-8"
        style={{ color: 'var(--wiz-muted)' }}>
        Espaço AmOri
      </motion.p>

      <motion.h1 {...fade(0.12)}
        className="font-display font-normal leading-[1.15] text-3xl md:text-4xl max-w-md"
        style={{ color: 'var(--wiz-text)' }}>
        Algumas histórias merecem ser guardadas{' '}
        <span style={{ color: 'var(--wiz-rose-dark)' }}>para sempre.</span>
      </motion.h1>

      <motion.p {...fade(0.24)} className="mt-5 text-sm max-w-xs leading-relaxed"
        style={{ color: 'var(--wiz-muted)' }}>
        Vou te guiar para transformar o que vocês viveram em uma experiência.
      </motion.p>

      <motion.button {...fade(0.4)} onClick={onNext}
        className="mt-12 rounded-full px-9 py-3.5 text-sm font-medium text-white transition-transform active:scale-[0.98] hover:-translate-y-0.5"
        style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 8px 30px rgba(201,122,142,0.28)' }}>
        Começar
      </motion.button>
    </div>
  )
}
