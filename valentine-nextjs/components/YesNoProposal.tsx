'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  question: string
  subtitle?: string
  yesLabel?: string
  noLabel?: string
  slug: string
}

export default function YesNoProposal({
  question,
  subtitle,
  yesLabel = '❤️ Sim!',
  noLabel = 'Não',
  slug,
}: Props) {
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null)
  const [loading, setLoading] = useState(false)
  const [noPos, setNoPos] = useState({ x: 0, y: 0 })

  async function respond(value: 'yes' | 'no') {
    setLoading(true)
    setAnswer(value)
    await fetch('/api/acceptance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, answer: value }),
    }).catch(() => {})
    setLoading(false)
  }

  function escapeNo() {
    const x = (Math.random() - 0.5) * 200
    const y = (Math.random() - 0.5) * 200
    setNoPos({ x, y })
  }

  if (answer === 'yes') {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass rounded-2xl p-10 text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="text-7xl mb-4"
        >💕</motion.div>
        <h2 className="text-3xl font-bold text-white">Que alegria! 🎉</h2>
        <p className="text-pink-300 mt-2">Essa resposta foi guardada para sempre 💌</p>
      </motion.div>
    )
  }

  return (
    <div className="glass rounded-2xl p-8 text-center">
      <p className="text-3xl font-bold text-white mb-2">{question}</p>
      {subtitle && <p className="text-pink-200 mb-8 text-lg">{subtitle}</p>}

      <div className="flex gap-4 justify-center items-center flex-wrap mt-6">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => respond('yes')}
          disabled={loading}
          className="bg-pink-500 hover:bg-pink-600 text-white px-10 py-4 rounded-full font-bold text-lg shadow-lg shadow-pink-500/30 transition"
        >
          {yesLabel}
        </motion.button>

        <motion.button
          animate={{ x: noPos.x, y: noPos.y }}
          transition={{ type: 'spring', stiffness: 300 }}
          onMouseEnter={escapeNo}
          onTouchStart={escapeNo}
          onClick={() => respond('no')}
          className="bg-white/10 text-white/50 px-8 py-4 rounded-full font-bold text-lg transition"
        >
          {noLabel}
        </motion.button>
      </div>
    </div>
  )
}
