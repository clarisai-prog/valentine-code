'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'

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
      transition={{ delay: Math.min(index * 0.08, 0.4) }}
      className="relative w-full aspect-square"
      style={{ perspective: 800 }}
    >
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={flipped ? 'Mostrar foto' : 'Mostrar mensagem'}
        className="absolute inset-0 cursor-pointer"
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-full h-full"
        >
          <div
            className="absolute inset-0 rounded-2xl overflow-hidden bg-white/5 flex items-center justify-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            {card.photoUrl ? (
              <Image
                src={card.photoUrl}
                alt=""
                width={400}
                height={400}
                sizes="(max-width: 640px) 50vw, 300px"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <span className="text-5xl" aria-hidden>📸</span>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            <p className="absolute bottom-3 left-0 right-0 text-center text-white/60 text-xs">
              Toque para ver
            </p>
          </div>

          <div
            className="absolute inset-0 rounded-2xl glass flex flex-col items-center justify-center p-4 text-center"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <p className="text-white/90 text-sm leading-relaxed">{card.message}</p>
          </div>
        </motion.div>
      </button>
    </motion.div>
  )
}

export default function FlipCards({ cards }: Props) {
  if (!cards?.length) return null
  return (
    <div className="glass rounded-2xl p-6">
      <p className="text-pink-300 text-sm uppercase tracking-widest mb-5 text-center">
        Nossas memórias
      </p>
      <div className="grid grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <Card key={i} card={card} index={i} />
        ))}
      </div>
    </div>
  )
}
