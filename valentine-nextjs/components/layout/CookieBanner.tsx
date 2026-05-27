'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'

const STORAGE_KEY = 'espacoamori_cookie_consent'

export type ConsentValue = 'accepted' | 'essential'

export function getCookieConsent(): ConsentValue | null {
  if (typeof window === 'undefined') return null
  const v = localStorage.getItem(STORAGE_KEY)
  return v === 'accepted' || v === 'essential' ? v : null
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Só mostra se ainda não decidiu
    if (!getCookieConsent()) {
      const id = setTimeout(() => setVisible(true), 800)
      return () => clearTimeout(id)
    }
  }, [])

  function accept() {
    localStorage.setItem(STORAGE_KEY, 'accepted')
    setVisible(false)
  }

  function essential() {
    localStorage.setItem(STORAGE_KEY, 'essential')
    setVisible(false)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Aviso de cookies"
          aria-live="polite"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 32 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="fixed bottom-4 left-4 right-4 z-[9998] max-w-xl mx-auto"
        >
          <div className="glass rounded-2xl p-5 border border-white/10 shadow-2xl">
            <p className="text-white/80 text-sm leading-relaxed mb-4">
              🍪 Usamos cookies essenciais para autenticação e, com seu consentimento, coletamos
              dados de uso para melhorar a plataforma. Consulte nossa{' '}
              <Link href="/privacy" className="text-pink-300 hover:underline">
                Política de Privacidade
              </Link>
              .
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={accept}
                className="flex-1 bg-pink-500 hover:bg-pink-600 text-white py-2.5 rounded-xl text-sm font-semibold transition"
              >
                Aceitar todos
              </button>
              <button
                onClick={essential}
                className="flex-1 bg-white/10 hover:bg-white/15 text-white/70 py-2.5 rounded-xl text-sm transition"
              >
                Somente essenciais
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
