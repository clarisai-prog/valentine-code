'use client'

// Fundo vivo — "ar colorido" da pele nova. Três blobs das cores da marca (rosa
// perolado, dourado, rosa) que derivam lentamente. O blur é estático no elemento
// (computado uma vez); só o `transform` (translate/scale) anima → compositing de
// GPU, performático em mobile. Respeita prefers-reduced-motion. Cores via --wiz-*.

import { motion, useReducedMotion } from 'framer-motion'

const BLOBS = [
  { color: 'var(--wiz-rose-light)', size: '55vw', pos: { top: '-12%', left: '-8%' }, blur: 60, opacity: 0.55, x: [0, 40, 0], y: [0, 28, 0], dur: 19 },
  { color: 'var(--wiz-gold)',       size: '58vw', pos: { bottom: '-18%', right: '-12%' }, blur: 72, opacity: 0.28, x: [0, -32, 0], y: [0, -38, 0], dur: 23 },
  { color: 'var(--wiz-rose)',       size: '42vw', pos: { top: '28%', right: '18%' }, blur: 56, opacity: 0.22, x: [0, 26, 0], y: [0, 34, 0], dur: 27 },
]

export default function FundoVivo() {
  const reduce = useReducedMotion()
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {BLOBS.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            ...b.pos,
            width: b.size,
            height: b.size,
            backgroundColor: b.color,
            filter: `blur(${b.blur}px)`,
            opacity: b.opacity,
            willChange: 'transform',
          }}
          animate={reduce ? undefined : { x: b.x, y: b.y }}
          transition={reduce ? undefined : { duration: b.dur, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}
