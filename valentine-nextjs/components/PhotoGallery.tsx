'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

interface Props {
  photos: string[]
}

export default function PhotoGallery({ photos }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const open = lightboxIndex !== null && photos[lightboxIndex]

  const close = useCallback(() => setLightboxIndex(null), [])
  const prev = useCallback(() => {
    setLightboxIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length))
  }, [photos.length])
  const next = useCallback(() => {
    setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length))
  }, [photos.length])

  // Bloqueia scroll do body + suporta teclado (Esc/Arrow).
  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [lightboxIndex, close, prev, next])

  if (!photos?.length) return null

  return (
    <>
      <div className="glass rounded-2xl p-6">
        <p className="text-pink-300 text-sm uppercase tracking-widest mb-5 text-center">
          Galeria
        </p>
        <div className="grid grid-cols-3 gap-2">
          {photos.map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              onClick={() => setLightboxIndex(i)}
              className="aspect-square rounded-xl overflow-hidden hover:scale-105 transition focus-visible:outline-pink-400"
              aria-label={`Abrir foto ${i + 1} em tela cheia`}
            >
              <Image
                src={url}
                alt=""
                width={240}
                height={240}
                sizes="(max-width: 640px) 33vw, 200px"
                className="w-full h-full object-cover"
                loading="lazy"
                unoptimized={false}
              />
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Visualização de foto ampliada"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={close}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-5xl max-h-full w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={photos[lightboxIndex!]!}
                alt=""
                width={1200}
                height={1200}
                sizes="100vw"
                className="w-full h-auto max-h-[85vh] rounded-2xl object-contain"
                priority
              />
              <button
                type="button"
                className="absolute top-4 right-4 text-white/80 hover:text-white text-3xl bg-black/40 rounded-full w-10 h-10"
                onClick={close}
                aria-label="Fechar"
              >
                ×
              </button>
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    className="absolute left-2 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-3xl bg-black/40 rounded-full w-10 h-10"
                    aria-label="Foto anterior"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-3xl bg-black/40 rounded-full w-10 h-10"
                    aria-label="Próxima foto"
                  >
                    ›
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
