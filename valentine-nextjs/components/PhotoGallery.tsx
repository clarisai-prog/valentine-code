'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

interface Props {
  photos: string[]
}

export default function PhotoGallery({ photos }: Props) {
  const [lightbox, setLightbox] = useState<string | null>(null)

  if (!photos?.length) return null

  return (
    <>
      <div className="glass rounded-2xl p-6">
        <p className="text-pink-300 text-sm uppercase tracking-widest mb-5 text-center">
          🖼️ Galeria
        </p>
        <div className="grid grid-cols-3 gap-2">
          {photos.map((url, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.07 }}
              className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition"
              onClick={() => setLightbox(url)}
            >
              <img
                src={url}
                alt={`Foto ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <motion.img
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              src={lightbox}
              alt=""
              className="max-w-full max-h-full rounded-2xl object-contain"
            />
            <button
              className="absolute top-4 right-4 text-white/60 hover:text-white text-3xl"
              onClick={() => setLightbox(null)}
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
