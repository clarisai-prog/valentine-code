'use client'

import { motion } from 'framer-motion'
import { calcAchievements } from '@/lib/dateCalculations'

interface Props {
  relationshipDate: string
  title?: string
}

export default function Achievements({ relationshipDate, title = 'Conquistas Desbloqueadas' }: Props) {
  const startDate = new Date(relationshipDate)
  const achievements = calcAchievements(startDate)

  const unlocked = achievements.filter((a) => a.unlocked)
  const locked = achievements.filter((a) => !a.unlocked)

  return (
    <div className="glass rounded-2xl p-8">
      <p className="text-primary text-sm uppercase tracking-widest mb-2">🏆 Conquistas</p>
      <h2 className="text-2xl font-bold text-on-surface mb-1">{title}</h2>
      <p className="text-on-surface-muted text-sm mb-8">
        {unlocked.length} de {achievements.length} desbloqueadas
      </p>

      <div className="flex flex-col gap-3">
        {unlocked.map((a, i) => (
          <motion.div
            key={a.title}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07 }}
            className="flex items-center gap-4 glass-elevated rounded-xl p-4 border border-primary/20"
          >
            <div className="w-12 h-12 rounded-full glass flex items-center justify-center text-2xl flex-shrink-0 glow-primary">
              {a.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-on-surface font-semibold">{a.title}</p>
              <p className="text-on-surface-muted text-sm truncate">{a.subtitle}</p>
            </div>
            <span className="text-primary text-xs font-medium px-2 py-1 glass rounded-full flex-shrink-0">
              ✓ Desbloqueada
            </span>
          </motion.div>
        ))}

        {locked.length > 0 && (
          <>
            <p className="text-on-surface-muted text-xs uppercase tracking-widest mt-4 mb-2">
              Em breve
            </p>
            {locked.slice(0, 3).map((a) => (
              <div
                key={a.title}
                className="flex items-center gap-4 bg-white/3 rounded-xl p-4 opacity-40"
              >
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-2xl flex-shrink-0 grayscale">
                  {a.emoji}
                </div>
                <div className="flex-1">
                  <p className="text-on-surface-variant font-semibold">{a.title}</p>
                  <p className="text-on-surface-muted text-sm">{a.daysRequired} dias juntos</p>
                </div>
                <span className="text-on-surface-muted text-xs px-2 py-1 border border-white/10 rounded-full">
                  🔒 Bloqueada
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
