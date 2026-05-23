'use client'

import { motion } from 'framer-motion'
import { Heart, Lock, Globe, Sparkles } from 'lucide-react'

const FEATURES = [
  {
    icon: Heart,
    title: 'Personalizado de verdade',
    description: 'Cada detalhe pensado para a pessoa que você ama.',
    color: 'text-primary',
  },
  {
    icon: Lock,
    title: 'Seguro e privado',
    description: 'Suas informações e memórias estão sempre protegidas.',
    color: 'text-on-surface',
  },
  {
    icon: Globe,
    title: 'Feito com tecnologia e coração',
    description: 'O Ori usa inteligência para criar, mas o amor vem de você.',
    color: 'text-on-surface',
  },
  {
    icon: Sparkles,
    title: 'Para qualquer ocasião',
    description: 'Aniversário, namoro, data especial ou só porque sim.',
    color: 'text-primary',
  },
]

export default function FeaturesSection() {
  return (
    <section className="py-16 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1, ease: 'easeOut' }}
              className="text-center"
            >
              <feature.icon
                className={`w-10 h-10 mx-auto ${feature.color}`}
                strokeWidth={2}
              />
              <h3 className="mt-4 font-body text-base font-semibold text-on-surface"
              >
                {feature.title}
              </h3>
              <p className="mt-2 font-body text-[13px] text-on-surface-muted leading-relaxed max-w-[200px] mx-auto"
              >
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
