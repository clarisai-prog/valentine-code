'use client'

import { motion } from 'framer-motion'

interface Props {
  conexaoUrl?: string | null
}

export default function ConexaoCelestial({ conexaoUrl }: Props) {
  // Auto-gate: URL existe
  if (!conexaoUrl) return null

  return (
    <section className="py-24 px-6 bg-black text-white">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-serif mb-4">Conexão Celestial</h2>
          <p className="text-gray-500 font-light tracking-widest uppercase text-xs">A energia que nos une</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="rounded-3xl overflow-hidden shadow-2xl border border-white/5"
        >
          <img
            src={conexaoUrl}
            alt="Conexão Celestial"
            className="w-full h-auto"
          />
        </motion.div>
      </div>
    </section>
  )
}
