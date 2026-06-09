'use client'

// Odômetro de dias — o número sobe de 0 até o total com inércia (freia suave),
// o "efeito IKEA" da narrativa ("o tempo voa"). Anima UM número via Framer Motion
// `animate` (não a tela) → custo zero, sem GSAP, sem canvas. Respeita reduced-motion.

import { useEffect, useState } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'

export default function Odometro({ dias }: { dias: number }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? dias : 0)

  useEffect(() => {
    if (reduce) { setN(dias); return }
    const controls = animate(0, dias, {
      duration: 2.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.floor(v)),
    })
    return () => controls.stop()
  }, [dias, reduce])

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="text-center py-3"
    >
      <div className="font-display leading-none" style={{ fontSize: 'clamp(46px, 13vw, 84px)', color: 'var(--wiz-rose-dark)' }}>
        {n.toLocaleString('pt-BR')}
      </div>
      <p className="text-sm mt-2" style={{ color: 'var(--wiz-muted)' }}>
        dias de história construída · o tempo voa
      </p>
    </motion.div>
  )
}
