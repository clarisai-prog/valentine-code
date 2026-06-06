'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'
import { UNIVERSOS } from '@/lib/universos/universos-dados'

interface Props {
  ctx: PresenteContext
}

export default function Abertura({ ctx }: Props) {
  const config = UNIVERSOS[ctx.universo.principal as keyof typeof UNIVERSOS] ?? UNIVERSOS['viagem']
  
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden bg-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="z-10 max-w-2xl space-y-8"
      >
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-gray-400 font-medium">
            {ctx.historia.marcaZero ? new Date(ctx.historia.marcaZero).toLocaleDateString('pt-BR') : ''}
          </p>
          <h1 className="text-5xl md:text-7xl font-serif text-gray-900">
            {ctx.destinatario.nome}
          </h1>
        </div>

        <div className="w-12 h-[1px] bg-gray-200 mx-auto" />

        <p className="text-xl md:text-2xl text-gray-600 font-light italic leading-relaxed px-4">
          "{config.frases.abertura.replace('{{nome}}', ctx.destinatario.nome)}"
        </p>

        <div className="pt-8">
          <p className="text-sm text-gray-400 uppercase tracking-widest">
            Por {ctx.criador.nome}
          </p>
        </div>
      </motion.div>

      {/* Decoração sutil baseada no universo */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <span className="absolute top-10 left-10 text-8xl">{config.emoji}</span>
        <span className="absolute bottom-10 right-10 text-8xl">{config.emoji}</span>
      </div>
    </section>
  )
}
