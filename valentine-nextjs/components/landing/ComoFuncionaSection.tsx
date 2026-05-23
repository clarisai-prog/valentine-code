'use client'

import { motion } from 'framer-motion'
import SectionTitle from '@/components/ui/SectionTitle'
import BadgeNumero from '@/components/ui/BadgeNumero'

const STEPS = [
  {
    number: 1,
    label: 'Você conta sobre o seu amor',
    emoji: '💌',
  },
  {
    number: 2,
    label: 'O Ori entende o que faz ele(a) brilhar',
    emoji: '🤖',
  },
  {
    number: 3,
    label: 'Criamos um presente único em um universo especial',
    emoji: '🎁',
  },
  {
    number: 4,
    label: 'Você revisa e personaliza cada detalhe',
    emoji: '📱',
  },
  {
    number: 5,
    label: 'Seu amor recebe uma experiência inesquecível',
    emoji: '✨',
  },
]

export default function ComoFuncionaSection() {
  return (
    <section id="como-funciona" className="py-section px-6 md:px-12 bg-surface-dim">
      <div className="max-w-container mx-auto">
        <SectionTitle
          title="Como funciona"
          subtitle="5 passos para criar algo inesquecível"
          decorator="stars"
          className="mb-16"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-4">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: i * 0.1, ease: 'easeOut' }}
              className="relative"
            >
              <div className="bg-surface rounded-2xl shadow-card p-6 pt-8 text-center relative">
                <BadgeNumero number={step.number} />
                <div className="text-5xl mb-4">{step.emoji}</div>
                <p className="font-body text-sm text-on-surface font-medium leading-snug">
                  {step.label}
                </p>
              </div>

              {/* Connector */}
              {i < STEPS.length - 1 && (
                <div className="hidden lg:flex absolute top-1/2 -right-2 translate-x-1/2 -translate-y-1/2 z-10">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
