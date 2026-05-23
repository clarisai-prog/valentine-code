'use client'

import { motion } from 'framer-motion'
import Star4pt from '@/components/ui/Star4pt'

export default function DepoimentoSection() {
  return (
    <section className="relative py-section px-6 md:px-12 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #7A6BA8 0%, #6B5B99 100%)',
      }}
    >
      {/* Decorative stars */}
      <Star4pt size={10} color="#FFFFFF" className="absolute top-[15%] left-[10%]" animate />
      <Star4pt size={8} color="#FFFFFF" className="absolute top-[25%] right-[20%]" animate />
      <Star4pt size={12} color="#FFFFFF" className="absolute bottom-[20%] left-[30%]" animate />
      <Star4pt size={6} color="#FFFFFF" className="absolute top-[40%] right-[10%]" animate />

      <div className="max-w-container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">
          {/* Polaroid */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-2 flex justify-center"
          >
            <div className="bg-white p-3 pb-10 shadow-polaroid"
              style={{ transform: 'rotate(-8deg)' }}
            >
              <div className="relative w-48 h-56 md:w-52 md:h-60 bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                <span className="text-6xl">👫</span>
              </div>
            </div>
          </motion.div>

          {/* Quote */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
            className="lg:col-span-3"
          >
            <blockquote className="font-display text-quote md:text-2xl text-white italic leading-relaxed max-w-lg"
            >
              &ldquo;Foi o presente mais lindo que já recebi. Ele sabia exatamente o que me faz feliz.&rdquo;
            </blockquote>

            <p className="mt-4 font-body text-sm text-white/70">
              — Ana, 27 anos
            </p>

            {/* Heart doodle */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="w-6 h-6 text-white/50 mt-6"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
