'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function CeuEstelar({ ctx }: Props) {
  const { ativo, starUrl, data } = ctx.extras.mapaEstrelas
  
  // Auto-gate: add-on ativo + imagem
  if (!ativo || !starUrl) return null

  return (
    <section className="py-24 px-6 bg-gray-900 text-white overflow-hidden relative">
      {/* Estrelas de fundo */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      <div className="max-w-4xl mx-auto relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-serif mb-4">O Céu da Nossa Noite</h2>
          <p className="text-gray-400 font-light tracking-widest uppercase text-xs">
            {data ? new Date(data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="relative aspect-square max-w-lg mx-auto rounded-full overflow-hidden border border-white/10 shadow-2xl bg-black/40 p-4"
        >
          <img
            src={starUrl}
            alt="Mapa das Estrelas"
            className="w-full h-full object-contain"
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-gray-400 italic font-light"
        >
          "As estrelas se alinharam exatamente assim no momento em que tudo começou."
        </motion.p>
      </div>
    </section>
  )
}
