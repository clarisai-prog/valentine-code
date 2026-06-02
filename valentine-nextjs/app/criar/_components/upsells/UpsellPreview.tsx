'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import type { UpsellKey } from '@/app/criar/_data/upsells'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

// Mockup animado (CSS puro) de cada add-on. Movido do StepExpansoes na Fase 4.
export default function UpsellPreview({ tipo, ativo, data }: { tipo: UpsellKey; ativo: boolean; data: WizardData }) {
  // Posições geradas só após montar (init []) — Math.random() em tempo de render
  // diverge entre servidor e client e causava mismatch de hidratação (#418).
  const [starPositions, setStarPositions] = useState<
    { top: string; left: string; duration: number; delay: number }[]
  >([])
  useEffect(() => {
    setStarPositions(
      Array.from({ length: 12 }, () => ({
        top: `${15 + Math.random() * 60}%`,
        left: `${10 + Math.random() * 80}%`,
        duration: 1.5 + Math.random(),
        delay: Math.random(),
      })),
    )
  }, [])

  if (tipo === 'jornada') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-end justify-center gap-6 pb-4" style={{ background: 'linear-gradient(180deg, #1a0a10 0%, #2d1b22 100%)' }}>
        {/* Plataformas */}
        <div className="w-12 h-2 rounded-full" style={{ backgroundColor: 'var(--wiz-rose)', opacity: 0.6 }} />
        <div className="w-12 h-2 rounded-full mb-6" style={{ backgroundColor: 'var(--wiz-gold)', opacity: 0.6 }} />
        <div className="w-12 h-2 rounded-full" style={{ backgroundColor: 'var(--wiz-rose)', opacity: 0.6 }} />
        {/* Personagem */}
        <motion.div
          animate={ativo ? { y: [0, -24, 0] } : { y: 0 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-2xl"
        >
          🧑‍🚀
        </motion.div>
        {/* Carta desbloqueando */}
        {ativo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute top-3 right-3 text-xl"
          >
            💌
          </motion.div>
        )}
      </div>
    )
  }

  if (tipo === 'ceu_estelar') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #0d0410 0%, #1a0a1e 100%)' }}>
        {/* Estrelas */}
        {starPositions.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white"
            style={{ top: pos.top, left: pos.left }}
            animate={ativo ? { opacity: [0.3, 1, 0.3] } : { opacity: 0.3 }}
            transition={{ duration: pos.duration, repeat: Infinity, delay: pos.delay }}
          />
        ))}
        <div className="text-center z-10">
          <p className="text-[10px] text-white/60">{data.cidade_encontro || 'Cidade do encontro'}</p>
          <p className="text-xs text-white/80">{data.marco_zero_data || 'Data especial'}</p>
        </div>
      </div>
    )
  }

  if (tipo === 'momento_final') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #1a0a10 0%, #2d1b22 100%)' }}>
        <div className="text-center space-y-2">
          <p className="text-xs text-white/70 px-4 line-clamp-1">
            {data.momento_final_pergunta || 'A pergunta que mudará tudo…'}
          </p>
          <motion.button
            animate={ativo ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="px-4 py-1.5 rounded-full text-xs font-medium"
            style={{ backgroundColor: 'var(--wiz-rose)', color: '#fff' }}
          >
            {data.momento_final_label_sim || 'Sim'}
          </motion.button>
        </div>
      </div>
    )
  }

  return null
}
