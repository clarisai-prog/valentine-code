'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { apiFetch } from '@/lib/apiClient'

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
  const [done, setDone] = useState(false)

  if (!questions?.length) return null

  async function answer(emoji: string, label: string) {
    const q = questions[current]
    apiFetch('/api/quiz-responses', {
      method: 'POST',
      body: { slug, questionId: q.id, emoji, label },
      timeoutMs: 8_000,
    }).catch(() => null)

    if (current + 1 >= questions.length) setDone(true)
    else setCurrent((c) => c + 1)
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-2xl p-8 text-center"
        role="status"
      >
        <div className="text-6xl mb-4" aria-hidden>🎊</div>
        <h3 className="text-2xl font-bold text-white">Quiz concluído!</h3>
        <p className="text-pink-300 mt-2">Suas respostas foram guardadas</p>
      </motion.div>
    )
  }

  const q = questions[current]
  const progress = ((current) / questions.length) * 100

  return (
    <section className="glass rounded-2xl p-6" aria-label="Quiz">
      <div className="flex justify-between items-center mb-6">
        <p className="text-pink-300 text-sm uppercase tracking-widest">Quiz</p>
        <span className="text-white/40 text-xs" aria-live="polite">
          {current + 1}/{questions.length}
        </span>
      </div>

      <div
        className="w-full bg-white/10 rounded-full h-1 mb-6"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <motion.div
          className="bg-pink-500 h-1 rounded-full"
          animate={{ width: `${progress}%` }}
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
                type="button"
                onClick={() => answer(opt.emoji, opt.label)}
                className="bg-white/5 hover:bg-pink-500/20 border border-white/10 hover:border-pink-500/40 rounded-xl p-4 text-center transition group"
              >
                <div className="text-3xl mb-1" aria-hidden>{opt.emoji}</div>
                <p className="text-white/80 text-sm group-hover:text-white transition">
                  {opt.label}
                </p>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
