'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'
import { getContadorTexto } from '@/lib/presente/contador'

interface Props {
  ctx: PresenteContext
}

function useCountdown(target: Date) {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const diff = now.getTime() - target.getTime()
  if (diff < 0) {
    return { anos: 0, meses: 0, dias: 0, horas: 0, minutos: 0, segundos: 0 }
  }

  const segundosTotais = Math.floor(diff / 1000)
  const minutosTotais = Math.floor(segundosTotais / 60)
  const horasTotais = Math.floor(minutosTotais / 60)
  const diasTotais = Math.floor(horasTotais / 24)

  const anos = Math.floor(diasTotais / 365)
  const diasRestantes = diasTotais % 365
  const meses = Math.floor(diasRestantes / 30)
  const dias = diasRestantes % 30
  const horas = horasTotais % 24
  const minutos = minutosTotais % 60
  const segundos = segundosTotais % 60

  return { anos, meses, dias, horas, minutos, segundos }
}

export default function TelaContador({ ctx }: Props) {
  const marco = ctx.historia.marcaZero
  const target = new Date(marco || 0)
  const { anos, meses, dias, horas, minutos, segundos } = useCountdown(target)

  // auto-gate: sem marco_zero válido, a seção não aparece (hook acima já foi chamado)
  if (!marco || Number.isNaN(new Date(marco).getTime())) return null

  const texto = getContadorTexto(ctx.universo.principal, 'tornamos_casal') ?? {
    frase_abertura: 'Nossa história começou há',
    frase_fechamento: 'e o melhor ainda está por vir.',
    is_teaser: false,
  }

  const unidades = [
    { label: 'anos', value: anos },
    { label: 'meses', value: meses },
    { label: 'dias', value: dias },
    { label: 'horas', value: horas },
    { label: 'min', value: minutos },
    { label: 'seg', value: segundos },
  ]

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20 text-center"
      style={{ backgroundColor: 'var(--color-surface-container)' }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="max-w-lg space-y-8"
      >
        <p className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>
          {texto.frase_abertura}
        </p>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {unidades.map((u) => (
            <div
              key={u.label}
              className="rounded-xl p-3 flex flex-col items-center justify-center"
              style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--ori-border)' }}
            >
              <span className="text-xl sm:text-2xl font-bold tabular-nums" style={{ color: 'var(--color-text)' }}>
                {String(u.value).padStart(2, '0')}
              </span>
              <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                {u.label}
              </span>
            </div>
          ))}
        </div>

        {texto.frase_fechamento && (
          <p className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>
            {texto.frase_fechamento}
          </p>
        )}
      </motion.div>
    </section>
  )
}
