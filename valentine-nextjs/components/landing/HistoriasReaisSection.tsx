'use client'

import { motion } from 'framer-motion'
import SectionTitle from '@/components/ui/SectionTitle'

const TESTIMONIALS = [
  {
    name: 'Julia',
    quote: 'O presente mais lindo que já recebi. Cada detalhe me emocionou.',
    rotation: -3,
  },
  {
    name: 'Lucas',
    quote: 'Nunca imaginei que uma página pudesse emocionar tanto. Perfeito!',
    rotation: 2,
  },
  {
    name: 'Marina',
    quote: 'Perfeito para o nosso aniversário. Ele ficou sem palavras.',
    rotation: -2,
  },
]

export default function HistoriasReaisSection() {
  return (
    <section className="py-section px-6 md:px-12 graph-paper">
      <div className="max-w-container mx-auto">
        <SectionTitle
          title="Histórias reais, amores reais"
          decorator="hearts"
          className="mb-16"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative"
            >
              <div
                className="bg-white p-3 pb-12 shadow-polaroid"
                style={{ transform: `rotate(${t.rotation}deg)` }}
              >
                <div className="relative w-full aspect-[4/3] bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center"
                >
                  <span className="text-5xl">💑</span>
                </div>
                <p className="mt-4 font-body text-[13px] text-[#2D2D3A] leading-relaxed px-2"
                >
                  &ldquo;{t.quote}&rdquo;
                </p>
                <p className="mt-2 font-body text-[13px] font-medium text-[#2D2D3A] px-2"
                >
                  — {t.name} <span className="text-primary">❤</span>
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
