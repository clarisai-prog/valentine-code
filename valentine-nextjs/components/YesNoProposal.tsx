'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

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
  const [error, setError] = useState<string | null>(null)
  const [noPos, setNoPos] = useState({ x: 0, y: 0 })
  // Sentinel para impedir double-submit em conexões lentas.
  const submitted = useRef(false)

  async function respond(value: 'yes' | 'no') {
    if (submitted.current) return
    submitted.current = true
    setLoading(true)
    setAnswer(value)
    setError(null)
    try {
      await apiFetch('/api/acceptance', {
        method: 'POST',
        body: { slug, answer: value },
        timeoutMs: 10_000,
      })
    } catch (err) {
      const e = err as ApiClientError
      if (e.status === 409) {
        // Já respondido — apresentação positiva, não erro.
      } else {
        setError(e.message ?? 'Erro ao enviar resposta')
        submitted.current = false
        setAnswer(null)
      }
    } finally {
      setLoading(false)
    }
  }

  function dodge() {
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
        role="status"
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="text-7xl mb-4"
          aria-hidden
        >
          💕
        </motion.div>
        <h2 className="text-3xl font-bold text-white">Que alegria!</h2>
        <p className="text-pink-300 mt-2">Essa resposta foi guardada</p>
      </motion.div>
    )
  }

  return (
    <div className="glass rounded-2xl p-8 text-center">
      <p className="text-3xl font-bold text-white mb-2">{question}</p>
      {subtitle && <p className="text-pink-200 mb-8 text-lg">{subtitle}</p>}

      <div className="flex gap-4 justify-center items-center flex-wrap mt-6">
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => respond('yes')}
          disabled={loading}
          className="bg-pink-500 hover:bg-pink-600 disabled:opacity-60 text-white px-10 py-4 rounded-full font-bold text-lg shadow-lg shadow-pink-500/30 transition"
        >
          {yesLabel}
        </motion.button>

        <motion.button
          type="button"
          animate={{ x: noPos.x, y: noPos.y }}
          transition={{ type: 'spring', stiffness: 300 }}
          onMouseEnter={dodge}
          onTouchStart={dodge}
          // Para teclado o botão não foge — clicar é o caminho aceito.
          onClick={() => respond('no')}
          className="bg-white/10 text-white/50 px-8 py-4 rounded-full font-bold text-lg transition"
        >
          {noLabel}
        </motion.button>
      </div>

      {error && (
        <p role="alert" className="text-red-300 mt-4 text-sm">
          {error}
        </p>
      )}
    </div>
  )
}
