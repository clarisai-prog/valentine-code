'use client'

import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function TelaGaleria({ ctx }: Props) {
  const fotos = ctx.galeria.fotos

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-3xl text-center space-y-8"
      >
        <div className="space-y-2">
          <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--color-text-muted)' }}>
            Nossas memórias
          </span>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
            Cada foto conta um pedaço da nossa história
          </h2>
        </div>

        {fotos.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            As fotos desta galeria ainda estão sendo reveladas…
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {fotos.map((url, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="aspect-square rounded-xl overflow-hidden bg-neutral-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Foto ${i + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  )
}
