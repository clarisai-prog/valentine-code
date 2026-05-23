'use client'

import { motion } from 'framer-motion'
import SectionTitle from '@/components/ui/SectionTitle'

const ITEMS = [
  { emoji: '💌', label: 'Carta personalizada' },
  { emoji: '📸', label: 'Galeria de memórias' },
  { emoji: '🎵', label: 'Playlist especial' },
  { emoji: '❓', label: 'Quiz do casal' },
  { emoji: '📅', label: 'Linha do tempo' },
  { emoji: '⏳', label: 'Contador de momentos' },
  { emoji: '💬', label: 'Declaração final' },
  { emoji: '🎁', label: 'Proposta de presente' },
]

export default function DentroDoPresenteSection() {
  const firstRow = ITEMS.slice(0, 6)
  const lastRow = ITEMS.slice(6)

  return (
    <section id="inspiracoes" className="py-section px-6 md:px-12">
      <div className="max-w-container mx-auto">
        <SectionTitle
          title="Dentro do seu presente"
          subtitle="Tudo o que importa, em um só lugar."
          decorator="stars"
          className="mb-16"
        />

        {/* 3x2 grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {firstRow.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="bg-surface rounded-2xl shadow-card p-6 text-center hover:-translate-y-1 hover:shadow-card-hover-pi transition-all duration-300"
            >
              <div className="text-5xl mb-3">{item.emoji}</div>
              <p className="font-body text-sm text-on-surface font-medium">{item.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Last row — 2 centered */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {lastRow.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i + 6) * 0.08 }}
              className="bg-surface rounded-2xl shadow-card p-6 text-center hover:-translate-y-1 hover:shadow-card-hover-pi transition-all duration-300"
            >
              <div className="text-5xl mb-3">{item.emoji}</div>
              <p className="font-body text-sm text-on-surface font-medium">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
