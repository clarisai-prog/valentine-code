'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function BoasVindas({ ctx }: Props) {
  // Sempre aparece
  return (
    <section className="py-24 px-6 bg-gray-50 flex flex-col items-center justify-center text-center min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-xl"
      >
        <h2 className="text-3xl md:text-4xl font-serif text-gray-800 mb-6">
          Oi, {ctx.destinatario.nome}!
        </h2>
        <div className="w-16 h-1 bg-gray-200 mx-auto mb-8 rounded-full" />
        <p className="text-lg text-gray-600 leading-relaxed font-light">
          Prepare o coração. Criamos este espaço para celebrar cada pedaço da nossa história. 
          O que você vai ver a seguir é um reflexo de tudo o que vivemos e de tudo o que ainda está por vir.
        </p>
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-12 text-gray-300"
        >
          <svg className="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="Step 19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  )
}
