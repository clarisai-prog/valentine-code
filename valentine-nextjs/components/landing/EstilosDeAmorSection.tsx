'use client'

import { motion } from 'framer-motion'
import SectionTitle from '@/components/ui/SectionTitle'
import Button from '@/components/ui/Button'

const AVATARES = [
  { emoji: '🐼', label: 'Otaku', bg: '#F5A9B8' },
  { emoji: '🐕', label: 'Pet Lover', bg: '#F5EDE3' },
  { emoji: '🔮', label: 'Astrologia', bg: '#9B7EDE' },
  { emoji: '🦉', label: 'Academia', bg: '#7FB5B5' },
  { emoji: '🐱', label: 'Gearhead', bg: '#C8A882' },
]

export default function EstilosDeAmorSection() {
  return (
    <section className="py-section px-6 md:px-12"
      style={{
        background: 'linear-gradient(180deg, rgba(240,213,224,0.08) 0%, rgba(232,200,216,0.05) 100%)',
      }}
    >
      <div className="max-w-container mx-auto text-center">
        <SectionTitle
          title="Feito para todos os estilos de amor"
          subtitle="Universos diferentes, o mesmo sentimento."
          decorator="hearts"
          className="mb-12"
        />

        <div className="flex flex-wrap justify-center gap-8">
          {AVATARES.map((avatar, i) => (
            <motion.div
              key={avatar.label}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="flex flex-col items-center"
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-3xl border-[3px] border-surface shadow-avatar"
                style={{ backgroundColor: avatar.bg }}
              >
                {avatar.emoji}
              </div>
              <p className="mt-3 font-body text-sm font-medium text-on-surface">
                {avatar.label}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-10">
          <Button variant="outline" href="#universos">
            Ver todos os universos ⭐
          </Button>
        </div>
      </div>
    </section>
  )
}
