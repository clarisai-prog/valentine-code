'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link as LinkIcon, Check, Copy, MessageCircle, Send } from 'lucide-react'

interface Props {
  url: string
  recipientName: string
  onClose: () => void
}

export default function ShareSheet({ url, recipientName, onClose }: Props) {
  const [copied, setCopied] = useState(false)
  const [qrUrl, setQrUrl] = useState('')

  useEffect(() => {
    // QR code gratuito via API do QRServer
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}&color=fb7185&bgcolor=1a0a1e`)
  }, [url])

  function copy() {
    navigator.clipboard.writeText(url).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`💌 Criei algo especial para você, ${recipientName}! Abre aqui: ${url}`)}`
  const telegram = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`💌 Uma mensagem especial para ${recipientName}`)}`

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          className="glass rounded-3xl p-8 w-full max-w-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-white font-bold text-lg inline-flex items-center gap-2">
              <LinkIcon size={18} /> Compartilhar
            </h3>
            <button onClick={onClose} className="text-white/40 hover:text-white text-xl transition">×</button>
          </div>

          {/* QR Code — gerado dinamicamente pelo qrserver; manter <img> evita
              passar pelo image optimizer (overkill para PNG de 200x200). */}
          {qrUrl && (
            <div className="flex justify-center mb-6">
              <div className="bg-white rounded-2xl p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrUrl} alt="QR code para o link" width={160} height={160} />
              </div>
            </div>
          )}

          {/* URL */}
          <div className="bg-white/10 rounded-xl px-3 py-2 mb-4 flex items-center gap-2">
            <p className="text-white/60 text-xs truncate flex-1 font-mono">{url}</p>
            <button
              onClick={copy}
              className="inline-flex items-center gap-1 text-pink-300 hover:text-pink-200 text-sm flex-shrink-0 transition"
            >
              {copied ? <><Check size={14} /> Copiado!</> : <><Copy size={14} /> Copiar</>}
            </button>
          </div>

          {/* Share buttons */}
          <div className="grid grid-cols-2 gap-3">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-green-500/80 hover:bg-green-500 text-white rounded-xl py-3 text-sm font-semibold transition"
            >
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a
              href={telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-blue-500/80 hover:bg-blue-500 text-white rounded-xl py-3 text-sm font-semibold transition"
            >
              <Send size={16} /> Telegram
            </a>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
