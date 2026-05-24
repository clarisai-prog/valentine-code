'use client'

import { motion } from 'framer-motion'

interface Props {
  onNext: () => void
}

export default function StepAbertura({ onNext }: Props) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0d0814 0%, #1a0a1c 50%, #12080f 100%)' }}
    >
      {/* Partículas decorativas CSS puro */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              background: 'rgba(232, 116, 138, 0.25)',
              top: `${10 + (i * 7.5) % 80}%`,
              left: `${5 + (i * 13) % 90}%`,
              animation: `floatParticle ${6 + (i % 5)}s ease-in-out ${i * 0.4}s infinite alternate`,
              filter: 'blur(0.5px)',
            }}
          />
        ))}
      </div>

      {/* Estrelas suaves */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        {['✦', '✧', '✦', '✧', '✦', '✧'].map((s, i) => (
          <span
            key={`star-${i}`}
            className="absolute text-rose-300/15"
            style={{
              fontSize: `${12 + (i % 3) * 6}px`,
              top: `${8 + i * 14}%`,
              left: `${12 + i * 15}%`,
              animation: `pulseSoft ${4 + i}s ease-in-out infinite`,
            }}
          >
            {s}
          </span>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
        className="relative z-10 w-full max-w-lg text-center"
      >
        {/* Ori badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex items-center justify-center gap-2 mb-10"
        >
          <span className="text-rose-400/40 text-xs">✦</span>
          <span
            className="font-display text-xs font-semibold tracking-widest uppercase"
            style={{ color: 'rgba(255,255,255,0.35)' }}
          >
            Ori
          </span>
          <span className="text-rose-400/40 text-xs">✦</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="text-3xl sm:text-4xl font-bold mb-5 leading-tight"
          style={{ color: '#fff', fontFamily: 'Dancing Script, cursive' }}
        >
          Algumas histórias<br />merecem ser guardadas<br />para sempre.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="text-sm sm:text-base mb-12 max-w-sm mx-auto"
          style={{ color: 'rgba(255,255,255,0.4)', lineHeight: 1.7 }}
        >
          Você está prestes a transformar memórias em uma experiência
          emocional que ela(ele) nunca vai esquecer.
        </motion.p>

        {/* CTA */}
        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.6 }}
          onClick={onNext}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-base transition-all"
          style={{
            background: 'linear-gradient(135deg, #e8748a 0%, #c45a6e 100%)',
            color: '#fff',
            boxShadow: '0 8px 32px rgba(232, 116, 138, 0.3)',
          }}
        >
          Começar experiência
          <span>→</span>
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          className="text-center text-xs mt-8"
          style={{ color: 'rgba(255,255,255,0.15)' }}
        >
          Leva menos de 5 minutos. Seus dados são privados.
        </motion.p>
      </motion.div>

      <style jsx global>{`
        @keyframes floatParticle {
          0% { transform: translateY(0) translateX(0); opacity: 0.3; }
          50% { opacity: 0.6; }
          100% { transform: translateY(-20px) translateX(10px); opacity: 0.2; }
        }
        @keyframes pulseSoft {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.35; }
        }
      `}</style>
    </div>
  )
}
