'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  slug: string
  senderName: string
  recipientName: string
  letterText: string
}

export default function SendByEmail({ slug, senderName, recipientName, letterText }: Props) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function send(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const url = `${window.location.origin}/p/${slug}`
    const res = await fetch('/api/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to_email: email,
        to_name: recipientName,
        from_name: senderName,
        message: letterText,
        project_url: url,
      }),
    })
    const data = await res.json()
    setLoading(false)
    if (res.ok) { setSent(true) } else { setError(data.error) }
  }

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white font-medium">📧 Enviar por e-mail</p>
          <p className="text-white/40 text-xs">Entrega direto na caixa de entrada</p>
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="text-pink-300 hover:text-pink-200 text-sm transition"
        >
          {open ? 'Fechar' : 'Enviar'}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {sent ? (
              <div className="mt-4 text-center">
                <p className="text-4xl mb-2">📬</p>
                <p className="text-pink-300 font-medium">E-mail enviado com sucesso!</p>
                <p className="text-white/40 text-xs mt-1">Verifique a caixa de entrada de {email}</p>
              </div>
            ) : (
              <form onSubmit={send} className="mt-4 flex flex-col gap-3">
                <input
                  type="email"
                  required
                  placeholder={`E-mail de ${recipientName}`}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {error && <p className="text-red-400 text-xs">❌ {error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white py-3 rounded-xl text-sm font-semibold transition"
                >
                  {loading ? 'Enviando...' : '💌 Enviar carta por e-mail'}
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
