'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function Galeria({ ctx }: Props) {
  const fotos = ctx.galeria.fotos || []
  
  // Auto-gate: ≥ 1 foto
  if (fotos.length === 0) return null

  return (
    <section className="py-24 px-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif text-gray-900 mb-4">Nossas Memórias</h2>
          <p className="text-gray-500 font-light tracking-widest uppercase text-xs">Instantes que se tornaram eternos</p>
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {fotos.map((foto, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="break-inside-avoid bg-white p-3 shadow-md hover:shadow-xl transition-shadow duration-300"
            >
              <div className="relative aspect-auto overflow-hidden">
                <img
                  src={foto}
                  alt={`Memória ${index + 1}`}
                  className="w-full h-auto object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-500"
                  loading="lazy"
                />
              </div>
              <div className="h-8 flex items-center justify-center">
                <div className="w-1 h-1 bg-gray-200 rounded-full" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
