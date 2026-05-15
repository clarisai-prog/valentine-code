'use client'

import { useEffect, useState } from 'react'
import { calcDuration, type Duration } from '@/lib/dateCalculations'

interface Props {
  relationshipDate: string // ISO string
  city?: string
  title?: string
}

const LABELS = [
  { key: 'years',   label: 'Anos'    },
  { key: 'months',  label: 'Meses'   },
  { key: 'days',    label: 'Dias'    },
  { key: 'hours',   label: 'Horas'   },
  { key: 'minutes', label: 'Minutos' },
  { key: 'seconds', label: 'Segundos'},
] as const

export default function RelationshipTimer({ relationshipDate, city, title = 'Nosso Tempo Juntos' }: Props) {
  const startDate = new Date(relationshipDate)
  const [dur, setDur] = useState<Duration>(() => calcDuration(startDate))

  useEffect(() => {
    const id = setInterval(() => setDur(calcDuration(startDate)), 1000)
    return () => clearInterval(id)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relationshipDate])

  return (
    <div className="glass rounded-2xl p-8 text-center">
      <p className="text-primary text-sm uppercase tracking-widest mb-2">⏱ Tempo juntos</p>
      <h2 className="text-2xl font-bold text-on-surface mb-1">{title}</h2>
      {city && (
        <p className="text-on-surface-muted text-sm mb-6">📍 {city}</p>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-6">
        {LABELS.map(({ key, label }) => (
          <div key={key} className="glass-low rounded-xl p-3 flex flex-col items-center">
            <span className="text-3xl font-bold tabular-nums text-on-surface leading-none">
              {String(dur[key]).padStart(2, '0')}
            </span>
            <span className="text-on-surface-muted text-xs mt-1">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
