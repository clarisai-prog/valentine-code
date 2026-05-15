'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  percent: number
  senderName: string
  recipientName: string
}

export default function HarmonyMeter({ percent, senderName, recipientName }: Props) {
  const [displayed, setDisplayed] = useState(0)

  // Counter animado. Cleanup explícito de TODOS os timers — versão anterior
  // tinha um setInterval interno que escapava do cleanup do useEffect.
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDisplayed(percent)
      return
    }

    let interval = 0
    const timeout = window.setTimeout(() => {
      let current = 0
      const step = Math.max(1, percent / 60)
      interval = window.setInterval(() => {
        current = Math.min(current + step, percent)
        setDisplayed(Math.round(current))
        if (current >= percent) {
          window.clearInterval(interval)
        }
      }, 16)
    }, 400)

    return () => {
      window.clearTimeout(timeout)
      if (interval) window.clearInterval(interval)
    }
  }, [percent])

  const color = percent >= 80 ? '#fb7185' : percent >= 60 ? '#f97316' : '#64748b'
  const radius = 50
  const circumference = 2 * Math.PI * radius

  return (
    <div className="glass rounded-2xl p-8 text-center">
      <p className="text-pink-300 text-sm uppercase tracking-widest mb-6">Compatibilidade</p>

      <div className="relative w-40 h-40 mx-auto mb-6" aria-label={`${percent}% de compatibilidade`}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" role="img" aria-hidden>
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
          <motion.circle
            cx="60" cy="60" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - percent / 100) }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.4 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-4xl font-bold text-white">{displayed}%</span>
        </div>
      </div>

      <p className="text-white/70">
        <span className="text-pink-400 font-semibold">{senderName}</span>
        {' & '}
        <span className="text-pink-400 font-semibold">{recipientName}</span>
      </p>
    </div>
  )
}
