'use client'

import { motion } from 'framer-motion'
import Button from '@/components/ui/Button'
import Star4pt from '@/components/ui/Star4pt'

export default function CTAFinalSection() {
  return (
    <section className="relative py-section px-6 md:px-12 overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at center, #7A6BA8 0%, #6B5B99 100%)',
      }}
    >
      {/* Starfield texture */}
      <div className="absolute inset-0 pointer-events-none"
      >
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              opacity: Math.random() * 0.4 + 0.4,
            }}
          />
        ))}
      </div>

      {/* Decorative stars */}
      <Star4pt size={14} color="#FFD700" className="absolute top-[15%] left-[8%]" animate />
      <Star4pt size={10} color="#FFD700" className="absolute top-[25%] right-[12%]" animate />
      <Star4pt size={12} color="#FFD700" className="absolute bottom-[20%] left-[15%]" animate />
      <Star4pt size={8} color="#FFFFFF" className="absolute top-[40%] right-[8%]" animate />
      <Star4pt size={16} color="#FFD700" className="absolute bottom-[30%] right-[20%]" animate />

      <div className="max-w-container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <h2 className="font-display text-section lg:text-4xl text-white font-semibold leading-tight"
            >
              Pronto para criar algo inesquecível?
            </h2>
            <p className="mt-4 font-body text-body-md text-white/85 max-w-md leading-relaxed"
            >
              O Ori está aqui para transformar seu amor em uma experiência única.
            </p>
            <div className="mt-8">
              <Button variant="primary" size="lg" href="/criar">
                Criar meu presente 💗
              </Button>
            </div>
          </motion.div>

          {/* Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex items-center justify-center"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-[60px] scale-150" />
              <div className="relative text-[8rem] md:text-[10rem] leading-none animate-float">
                🤖
              </div>
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[5rem] leading-none opacity-80"
              >
                ☁️
              </div>
              <div className="absolute top-[50%] left-[55%] text-[4rem] leading-none animate-float"
                style={{ animationDelay: '1s' }}
              >
                💌
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
