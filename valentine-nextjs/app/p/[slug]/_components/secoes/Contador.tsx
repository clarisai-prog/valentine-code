'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import type { PresenteContext } from '../../../../../lib/presente/context'

interface Props {
  ctx: PresenteContext
}

export default function Contador({ ctx }: Props) {
  const [timeLeft, setTimeLeft] = useState({
    anos: 0, meses: 0, dias: 0, horas: 0, minutos: 0, segundos: 0
  })

  useEffect(() => {
    if (!ctx.historia.marcaZero) return

    const timer = setInterval(() => {
      const start = new Date(ctx.historia.marcaZero).getTime()
      const now = new Date().getTime()
      const diff = now - start

      if (diff < 0) return

      const segundos = Math.floor((diff / 1000) % 60)
      const minutos = Math.floor((diff / 1000 / 60) % 60)
      const horas = Math.floor((diff / (1000 * 60 * 60)) % 24)
      const diasTotal = Math.floor(diff / (1000 * 60 * 60 * 24))
      
      // Cálculo simplificado para exibição visual
      const anos = Math.floor(diasTotal / 365)
      const meses = Math.floor((diasTotal % 365) / 30)
      const dias = Math.floor((diasTotal % 365) % 30)

      setTimeLeft({ anos, meses, dias, horas, minutos, segundos })
    }, 1000)

    return () => clearInterval(timer)
  }, [ctx.historia.marcaZero])

  // Auto-gate: data válida
  if (!ctx.historia.marcaZero || isNaN(new Date(ctx.historia.marcaZero).getTime())) return null

  const items = [
    { label: 'Anos', value: timeLeft.anos },
    { label: 'Meses', value: timeLeft.meses },
    { label: 'Dias', value: timeLeft.dias },
    { label: 'Horas', value: timeLeft.horas },
    { label: 'Minutos', value: timeLeft.minutos },
    { label: 'Segundos', value: timeLeft.segundos },
  ]

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-serif text-gray-900 mb-12">Nosso Tempo Juntos</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 md:gap-8">
          {items.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-gray-50 p-6 rounded-2xl border border-gray-100"
            >
              <div className="text-3xl md:text-4xl font-serif text-gray-900 mb-1">
                {item.value}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold">
                {item.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
