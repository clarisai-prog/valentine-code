'use client'

// Preview dos add-ons na pele NOVA — substitui o UpsellPreview do /criar (caixa quase-preta
// sem moldura + emojis). Aqui: vinho quente da paleta, EMOLDURADO como um "display" (vira
// objeto, não buraco), e emoji → forma/ícone de linha. Reusa só os dados (tipo/ativo/data).
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail } from 'lucide-react'
import type { UpsellKey } from '@/app/criar/_data/upsells'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

// Vinho profundo da família rosé (não preto-azulado) + acabamento de "tela emoldurada".
const VINHO = 'linear-gradient(180deg, #2a0e1a 0%, #3a1626 100%)'
const DISPLAY = {
  border: '1px solid rgba(255,250,248,0.12)',
  boxShadow: 'inset 0 1px 0 rgba(255,250,248,0.07), 0 10px 26px -12px rgba(58,22,38,0.55)',
}

export default function UpsellPreviewNovo({ tipo, ativo, data }: { tipo: UpsellKey; ativo: boolean; data: WizardData }) {
  const [stars, setStars] = useState<{ top: string; left: string; duration: number; delay: number }[]>([])
  useEffect(() => {
    setStars(Array.from({ length: 12 }, () => ({
      top: `${15 + Math.random() * 60}%`,
      left: `${10 + Math.random() * 80}%`,
      duration: 1.5 + Math.random(),
      delay: Math.random(),
    })))
  }, [])

  if (tipo === 'jornada') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-end justify-center gap-6 pb-4" style={{ background: VINHO, ...DISPLAY }}>
        <div className="w-12 h-2 rounded-full" style={{ backgroundColor: 'var(--wiz-rose)', opacity: 0.6 }} />
        <div className="w-12 h-2 rounded-full mb-6" style={{ backgroundColor: 'var(--wiz-gold)', opacity: 0.6 }} />
        <div className="w-12 h-2 rounded-full" style={{ backgroundColor: 'var(--wiz-rose)', opacity: 0.6 }} />
        {/* avatar (era 🧑‍🚀) → ponto de luz dourado que pula */}
        <motion.div
          animate={ativo ? { y: [0, -24, 0] } : { y: 0 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full"
          style={{ background: 'var(--wiz-gold)', boxShadow: '0 0 12px rgba(212,168,83,0.85)' }}
        />
        {/* carta desbloqueando (era 💌) → ícone de linha */}
        {ativo && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute top-3 right-3"
            style={{ color: 'rgba(255,250,248,0.85)' }}
          >
            <Mail size={16} strokeWidth={1.6} />
          </motion.div>
        )}
      </div>
    )
  }

  if (tipo === 'ceu_estelar') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(180deg, #1c0a18 0%, #2a0e1a 100%)', ...DISPLAY }}>
        {stars.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{ top: pos.top, left: pos.left, background: 'rgba(255,250,248,0.9)' }}
            animate={ativo ? { opacity: [0.3, 1, 0.3] } : { opacity: 0.3 }}
            transition={{ duration: pos.duration, repeat: Infinity, delay: pos.delay }}
          />
        ))}
        <div className="text-center z-10" style={{ color: 'rgba(255,250,248,0.85)' }}>
          <p className="text-[10px]" style={{ opacity: 0.7 }}>{data.cidade_encontro || 'Cidade do encontro'}</p>
          <p className="text-xs">{data.marco_zero_data || 'Data especial'}</p>
        </div>
      </div>
    )
  }

  if (tipo === 'momento_final') {
    return (
      <div className="relative h-32 rounded-xl overflow-hidden flex items-center justify-center px-5" style={{ background: VINHO, ...DISPLAY }}>
        <div className="text-center space-y-2.5">
          <p className="text-sm italic leading-snug line-clamp-2" style={{ fontFamily: 'Georgia, serif', color: 'rgba(255,250,248,0.82)' }}>
            {data.momento_final_pergunta || 'A pergunta que mudará tudo…'}
          </p>
          <motion.span
            animate={ativo ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="inline-block px-5 py-1.5 rounded-full text-xs font-medium"
            style={{ backgroundColor: 'var(--wiz-rose)', color: '#fff' }}
          >
            {data.momento_final_label_sim || 'Sim'}
          </motion.span>
        </div>
      </div>
    )
  }

  return null
}
