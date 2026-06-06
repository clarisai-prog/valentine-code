'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function LinhaTempo({ ctx }: Props) {
  const marcos = ctx.linhaTempo || []
  
  // Auto-gate: ≥ 4 marcos
  if (marcos.length < 4) return null

  return (
    <section className="py-24 px-6 bg-gray-50 overflow-hidden">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-4xl font-serif text-gray-900 mb-4">Nossa Linha do Tempo</h2>
          <div className="w-12 h-[1px] bg-gray-300 mx-auto" />
        </div>

        <div className="relative">
          {/* Linha central */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[1px] bg-gray-200" />

          <div className="space-y-12">
            {marcos.map((marco, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`relative flex items-center gap-8 md:gap-0 ${
                  index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Conteúdo */}
                <div className="flex-1 md:w-1/2 ml-12 md:ml-0">
                  <div className={`bg-white p-6 rounded-2xl shadow-sm border border-gray-100 ${
                    index % 2 === 0 ? 'md:mr-12' : 'md:ml-12'
                  }`}>
                    <span className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-2 block">
                      {marco.data}
                    </span>
                    <h3 className="text-lg font-serif text-gray-800">{marco.titulo}</h3>
                  </div>
                </div>

                {/* Marcador */}
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-3 h-3 bg-gray-900 rounded-full border-4 border-white shadow-sm z-10" />

                {/* Espaçador para o outro lado */}
                <div className="hidden md:block flex-1 w-1/2" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
