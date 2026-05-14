'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export interface QuizQuestion {
  id: string
  question: string
  options: { emoji: string; label: string }[]
}

interface Props {
  questions: QuizQuestion[]
  slug: string
}

export default function LoveQuiz({ questions, slug }: Props) {
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  if (!questions?.length) return null

  async function answer(emoji: string, label: string) {
    const q = questions[current]
    const next = { ...answers, [q.id]: label }
    setAnswers(next)

    await fetch('/api/quiz-responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, questionId: q.id, emoji, label }),
    }).catch(() => {})

    if (current + 1 >= questions.length) {
      setDone(true)
    } else {
      setCurrent((c) => c + 1)
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-2xl p-8 text-center"
      >
        <div className="text-6xl mb-4">🎊</div>
        <h3 className="text-2xl font-bold text-white">Quiz concluído!</h3>
        <p className="text-pink-300 mt-2">Suas respostas foram guardadas 💕</p>
      </motion.div>
    )
  }

  const q = questions[current]

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex justify-between items-center mb-6">
        <p className="text-pink-300 text-sm uppercase tracking-widest">❓ Quiz do Amor</p>
        <span className="text-white/40 text-xs">{current + 1}/{questions.length}</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-white/10 rounded-full h-1 mb-6">
        <motion.div
          className="bg-pink-500 h-1 rounded-full"
          animate={{ width: `${((current) / questions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
        >
          <p className="text-white text-xl font-medium mb-6 text-center">{q.question}</p>
          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt) => (
              <button
                key={opt.label}
                onClick={() => answer(opt.emoji, opt.label)}
                className="bg-white/5 hover:bg-pink-500/20 border border-white/10 hover:border-pink-500/40 rounded-xl p-4 text-center transition group"
              >
                <div className="text-3xl mb-1">{opt.emoji}</div>
                <p className="text-white/80 text-sm group-hover:text-white transition">{opt.label}</p>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
