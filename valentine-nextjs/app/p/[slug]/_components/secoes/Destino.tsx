'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function Destino({ ctx }: Props) {
  const d = ctx.extras.destino
  
  // Auto-gate: destino.ativo
  if (!d.ativo) return null

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif text-gray-900 mb-4">Escrito no Destino</h2>
          <p className="text-gray-500 font-light tracking-widest uppercase text-xs">Sinergia entre {d.signoCriador} e {d.signoDestinatario}</p>
        </div>

        <div className="bg-gray-50 rounded-3xl p-8 md:p-12 border border-gray-100 shadow-sm">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="shrink-0 relative">
              <div className="text-7xl md:text-8xl font-serif text-gray-900 flex items-baseline">
                {d.score}
                <span className="text-3xl md:text-4xl text-gray-300 ml-1">%</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-gray-400 font-bold mt-2 text-center">
                Compatibilidade
              </div>
            </div>

            <div className="flex-1">
              <div className="w-full h-2 bg-gray-200 rounded-full mb-8 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${d.score}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="h-full bg-gray-900 rounded-full"
                />
              </div>
              
              <div className="prose prose-gray max-w-none">
                <p className="text-lg text-gray-700 leading-relaxed font-light italic">
                  {d.leitura || "O universo conspira a favor dessa união. A combinação das suas energias cria uma harmonia única e poderosa."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
