'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Star4pt from '@/components/ui/Star4pt'

export default function HeroSection() {
  return (
    <section className="relative min-h-[85vh] flex items-center overflow-hidden pt-16">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[100px]" />
      </div>

      {/* Decorative stars */}
      <Star4pt size={14} color="#D4A853" className="absolute top-[20%] left-[10%]" animate />
      <Star4pt size={10} color="#D4A853" className="absolute top-[30%] right-[15%]" animate />
      <Star4pt size={12} color="#FFFFFF" className="absolute bottom-[25%] left-[20%]" animate />
      <Star4pt size={8} color="#D4A853" className="absolute top-[15%] right-[35%]" animate />
      <Star4pt size={16} color="#D4A853" className="absolute bottom-[35%] right-[10%]" animate />

      <div className="max-w-container mx-auto px-6 md:px-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Text column */}
          <div className="order-2 lg:order-1 text-center lg:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="font-display text-hero lg:text-hero-lg text-on-surface leading-[1.1]"
            >
              O presente que une
              <br />
              <span className="font-display italic text-accent">
                seu amor
              </span>
              <br />
              ao universo de quem você ama.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
              className="mt-6 font-body text-body-md text-on-surface-muted max-w-md mx-auto lg:mx-0 leading-relaxed"
            >
              O Ori cria experiências personalizadas com base no que faz os olhos do seu amor brilharem.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
              className="mt-8 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start"
            >
              <Button variant="primary" size="lg" href="/criar">
                Criar meu presente 💗
              </Button>
              <Link
                href="#como-funciona"
                className="font-body text-sm text-on-surface hover:text-primary transition-colors duration-200"
              >
                Como funciona →
              </Link>
            </motion.div>
          </div>

          {/* Illustration column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
            className="order-1 lg:order-2 flex items-center justify-center"
          >
            <div className="relative">
              {/* Glow behind robot */}
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-[60px] scale-150" />

              <div className="relative text-[8rem] md:text-[10rem] leading-none animate-float">
                🤖
              </div>

              {/* Clouds */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[4rem] leading-none opacity-80">
                ☁️
              </div>

              {/* Envelope */}
              <div className="absolute top-[60%] left-[60%] text-[3rem] leading-none animate-float"
                style={{ animationDelay: '1s' }}
              >
                💌
              </div>

              {/* Floating hearts */}
              <div className="absolute -top-4 right-[10%] text-[1.5rem] animate-float"
                style={{ animationDelay: '0.5s' }}
              >
                💕
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
