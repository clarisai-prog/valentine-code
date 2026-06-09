'use client'

// Ato 0 — Abertura. Tela de entrada: tipografia protagonista + presença da Ori +
// fundo vivo. Envolve em `wizard-theme` (a abertura não usa a casca, então precisa
// do tema pra as vars --wiz-* valerem) e respira cor desde o primeiro segundo.

import { motion, useReducedMotion } from 'framer-motion'
import FundoVivo from '@/app/criar-novo/_components/FundoVivo'
import OriOrbe from '@/app/criar-novo/_components/OriOrbe'

const EASE = [0.16, 1, 0.3, 1] as const

export default function AtoAbertura({ onNext }: { onNext: () => void }) {
  const reduce = useReducedMotion()
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0 } : { duration: 0.9, ease: EASE, delay },
  })

  return (
    <div className="wizard-theme pele-glass relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden px-6 text-center"
      style={{ backgroundColor: 'var(--wiz-bg)' }}>
      <FundoVivo />

      <div className="relative z-10 flex flex-col items-center">
        <motion.div {...fade(0)} className="mb-9">
          <OriOrbe size={56} />
        </motion.div>

        <motion.p {...fade(0.1)} className="text-[11px] uppercase tracking-[0.32em] mb-6"
          style={{ color: 'var(--wiz-muted)' }}>
          Espaço AmOri
        </motion.p>

        <motion.h1 {...fade(0.2)}
          className="font-display font-normal leading-[1.15] text-3xl md:text-4xl max-w-md"
          style={{ color: 'var(--wiz-text)' }}>
          Algumas histórias merecem ser guardadas{' '}
          <span style={{ color: 'var(--wiz-rose-dark)' }}>para sempre.</span>
        </motion.h1>

        <motion.p {...fade(0.32)} className="mt-5 text-sm max-w-xs leading-relaxed"
          style={{ color: 'var(--wiz-muted)' }}>
          Vou te guiar para transformar o que vocês viveram em uma experiência.
        </motion.p>

        <motion.button {...fade(0.46)} onClick={onNext}
          whileHover={reduce ? undefined : { scale: 1.04, y: -2 }}
          whileTap={reduce ? undefined : { scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          className="mt-12 rounded-full px-9 py-3.5 text-sm font-medium text-white"
          style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 8px 30px rgba(201,122,142,0.28)' }}>
          Começar
        </motion.button>
      </div>
    </div>
  )
}
