'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  text: string
  senderName: string
}

export default function SealedLetter({ text, senderName }: Props) {
  const [opened, setOpened] = useState(false)

  return (
    <div className="flex flex-col items-center gap-6">
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.button
            key="envelope"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            onClick={() => setOpened(true)}
            className="flex flex-col items-center gap-3 cursor-pointer group"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              className="text-8xl select-none"
            >
              💌
            </motion.div>
            <p className="text-pink-300 text-sm uppercase tracking-widest group-hover:text-pink-200 transition">
              Toque para abrir
            </p>
          </motion.button>
        ) : (
          <motion.div
            key="letter"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="glass rounded-2xl p-8 w-full"
          >
            <p className="text-pink-300 text-xs uppercase tracking-widest mb-6 text-center">
              ✦ Carta aberta ✦
            </p>
            <p className="text-white/90 text-lg leading-relaxed whitespace-pre-line font-light">
              {text}
            </p>
            <p className="text-pink-300 text-right mt-6 font-medium">— {senderName}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
