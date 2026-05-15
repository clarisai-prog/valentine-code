'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion'
import { calcWrappedStats, type WrappedStat } from '@/lib/dateCalculations'

interface Props {
  relationshipDate: string
  senderName: string
  recipientName: string
  title?: string
}

function AnimatedNumber({ target }: { target: number }) {
  const motionVal = useMotionValue(0)
  const spring = useSpring(motionVal, { stiffness: 80, damping: 20 })
  const [display, setDisplay] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (inView) motionVal.set(target)
  }, [inView, motionVal, target])

  useEffect(() => {
    const unsub = spring.on('change', (v) => setDisplay(Math.round(v)))
    return unsub
  }, [spring])

  return <span ref={ref}>{display.toLocaleString('pt-BR')}</span>
}

function StatCard({ stat, index }: { stat: WrappedStat; index: number }) {
  // Tenta extrair o número do value para animar
  const numeric = Number(stat.value.replace(/\D/g, ''))
  const isNumeric = !isNaN(numeric) && numeric > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, type: 'spring', stiffness: 100 }}
      className={`rounded-2xl p-6 bg-gradient-to-br ${stat.color} flex flex-col justify-end min-h-[140px] relative overflow-hidden`}
    >
      {/* Glow de fundo */}
      <div className="absolute inset-0 opacity-20 bg-white rounded-2xl blur-xl" />

      <p className="relative text-white/90 text-sm mb-1">{stat.label}</p>
      <p className="relative text-white text-4xl font-bold tabular-nums leading-none">
        {isNumeric ? <AnimatedNumber target={numeric} /> : stat.value}
      </p>
    </motion.div>
  )
}

export default function CoupleWrapped({ relationshipDate, senderName, recipientName, title }: Props) {
  const startDate = new Date(relationshipDate)
  const stats = calcWrappedStats(startDate)
  const displayTitle = title ?? `${senderName} & ${recipientName}`

  return (
    <div className="glass rounded-2xl p-8">
      <p className="text-primary text-sm uppercase tracking-widest mb-2">🎵 Retrospectiva</p>
      <h2 className="text-2xl font-bold text-on-surface mb-1">{displayTitle}</h2>
      <p className="text-on-surface-muted text-sm mb-8">Tudo que vivemos em números</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} stat={s} index={i} />
        ))}
      </div>
    </div>
  )
}
