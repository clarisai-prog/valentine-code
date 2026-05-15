'use client'

import { motion } from 'framer-motion'

export interface Milestone {
  id: string
  date: string       // YYYY-MM-DD
  title: string
  description?: string
  emoji?: string
}

interface Props {
  milestones: Milestone[]
  title?: string
}

function formatDate(iso: string): string {
  try {
    return new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR', {
      day: 'numeric', month: 'long', year: 'numeric',
    })
  } catch {
    return iso
  }
}

export default function Timeline({ milestones, title = 'Nossa Jornada' }: Props) {
  if (!milestones.length) return null

  const sorted = [...milestones].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  return (
    <div className="glass rounded-2xl p-8">
      <p className="text-primary text-sm uppercase tracking-widest mb-2">📖 Linha do tempo</p>
      <h2 className="text-2xl font-bold text-on-surface mb-8">{title}</h2>

      <div className="relative">
        {/* Linha vertical */}
        <div className="absolute left-5 top-0 bottom-0 w-px bg-white/10" />

        <div className="flex flex-col gap-8">
          {sorted.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex gap-5 pl-2"
            >
              {/* Ponto na linha */}
              <div className="relative flex-shrink-0 w-8 h-8 rounded-full glass-elevated border border-white/20 flex items-center justify-center text-lg z-10 mt-1">
                {m.emoji ?? '💕'}
              </div>

              <div>
                <p className="text-primary text-xs tracking-wide mb-1">{formatDate(m.date)}</p>
                <p className="text-on-surface font-semibold">{m.title}</p>
                {m.description && (
                  <p className="text-on-surface-variant text-sm mt-1 leading-relaxed">{m.description}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
