'use client'

// Presença da Ori — um orbe que "respira". Âncora emocional ("tem alguém aqui
// com você"). Anima só scale/opacity (+ glow com blur estático) → GPU, sem
// box-shadow animado (que repinta no main thread). Cores via --wiz-*.

import { motion, useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

export default function OriOrbe({ size = 48 }: { size?: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      {/* glow pulsante atrás */}
      {!reduce && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ backgroundColor: 'var(--wiz-rose)', filter: 'blur(14px)', willChange: 'transform, opacity' }}
          animate={{ opacity: [0.25, 0.55, 0.25], scale: [1, 1.3, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {/* orbe */}
      <motion.div
        className="relative rounded-full flex items-center justify-center"
        style={{
          width: size,
          height: size,
          background: 'linear-gradient(135deg, var(--wiz-rose), var(--wiz-rose-light))',
          willChange: 'transform',
        }}
        animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
        transition={reduce ? undefined : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkles className="text-white" style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={1.6} />
      </motion.div>
    </div>
  )
}
