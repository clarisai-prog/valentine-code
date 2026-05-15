'use client'

import { motion } from 'framer-motion'
import { calcCuriosities } from '@/lib/dateCalculations'

interface Props {
  relationshipDate: string
  city?: string
  title?: string
}

export default function Curiosities({ relationshipDate, city, title = 'Curiosidades sobre Vocês' }: Props) {
  const startDate = new Date(relationshipDate)
  const items = calcCuriosities(startDate, city)

  return (
    <div className="glass rounded-2xl p-8">
      <p className="text-primary text-sm uppercase tracking-widest mb-2">🔮 Curiosidades</p>
      <h2 className="text-2xl font-bold text-on-surface mb-8">{title}</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07 }}
            className="glass-low rounded-xl p-5 flex items-start gap-4"
          >
            <span className="text-3xl leading-none flex-shrink-0">{item.emoji}</span>
            <div>
              <p className="text-on-surface-muted text-xs uppercase tracking-wide mb-1">
                {item.label}
              </p>
              <p className="text-on-surface font-semibold">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
