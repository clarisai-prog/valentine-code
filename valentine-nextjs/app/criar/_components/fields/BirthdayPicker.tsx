'use client'

import { useState } from 'react'
import { inputClass, fieldStyle } from './fieldStyles'

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

interface Props {
  value: string                       // formato MM-DD ('' quando incompleto)
  onChange: (mmdd: string) => void    // emite '' enquanto faltar mês ou dia
  ariaLabelMes: string
  ariaLabelDia: string
}

// Seletor de aniversário Mês/Dia (sem ano). Substitui os ~120L duplicados do
// StepHistoria. Mantém estado local de mês/dia mas RE-SINCRONIZA quando o `value`
// muda externamente (pré-preenchimento do perfil, ou voltar/editar) usando o
// padrão oficial do React de "ajustar estado durante a renderização" — sem
// useEffect e sem o bug de espelho que travava a edição (#1).
export default function BirthdayPicker({ value, onChange, ariaLabelMes, ariaLabelDia }: Props) {
  const [mm, setMm] = useState(() => value.split('-')[0] ?? '')
  const [dd, setDd] = useState(() => value.split('-')[1] ?? '')
  const [prevValue, setPrevValue] = useState(value)

  if (value !== prevValue) {
    setPrevValue(value)
    setMm(value.split('-')[0] ?? '')
    setDd(value.split('-')[1] ?? '')
  }

  function emit(nextMm: string, nextDd: string) {
    onChange(nextMm && nextDd ? `${nextMm}-${nextDd}` : '')
  }

  return (
    <div className="flex gap-2">
      <select
        value={mm}
        onChange={(e) => { setMm(e.target.value); emit(e.target.value, dd) }}
        className={inputClass}
        style={fieldStyle}
        aria-label={ariaLabelMes}
      >
        <option value="">Mês</option>
        {MESES.map((m, i) => (
          <option key={i} value={String(i + 1).padStart(2, '0')}>{m}</option>
        ))}
      </select>
      <select
        value={dd}
        onChange={(e) => { setDd(e.target.value); emit(mm, e.target.value) }}
        className={inputClass + ' w-24'}
        style={fieldStyle}
        aria-label={ariaLabelDia}
      >
        <option value="">Dia</option>
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
        ))}
      </select>
    </div>
  )
}
