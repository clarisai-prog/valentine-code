'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

export interface FlipCardData {
  photoUrl?: string
  message: string
}

interface Props {
  cards: FlipCardData[]
}

function Card({ card, index }: { card: FlipCardData; index: number }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="relative w-full aspect-square cursor-pointer"
      style={{ perspective: 800 }}
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative w-full h-full"
      >
        {/* Frente — foto */}
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden bg-white/5 flex items-center justify-center"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {card.photoUrl ? (
            <img
              src={card.photoUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-5xl">📸</span>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <p className="absolute bottom-3 left-0 right-0 text-center text-white/60 text-xs">
            Toque para ver ✨
          </p>
        </div>

        {/* Verso — mensagem */}
        <div
          className="absolute inset-0 rounded-2xl glass flex flex-col items-center justify-center p-4 text-center"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <p className="text-white/90 text-sm leading-relaxed">{card.message}</p>
          <p className="text-pink-400 text-xs mt-3">💕</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function FlipCards({ cards }: Props) {
  if (!cards?.length) return null

  return (
    <div className="glass rounded-2xl p-6">
      <p className="text-pink-300 text-sm uppercase tracking-widest mb-5 text-center">
        📸 Nossas Memórias
      </p>
      <div className="grid grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <Card key={i} card={card} index={i} />
        ))}
      </div>
    </div>
  )
}
