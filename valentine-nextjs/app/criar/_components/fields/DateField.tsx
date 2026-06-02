'use client'

import { inputClass, fieldStyle } from './fieldStyles'

interface Props {
  value: string                 // YYYY-MM-DD
  onChange: (v: string) => void
  ariaLabel: string
  min?: string
  max?: string                  // #6 — marco-zero não pode ser futuro (exceto namoro)
  invalid?: boolean
  hint?: string                 // microcopy / mensagem de validação
}

export default function DateField({ value, onChange, ariaLabel, min, max, invalid, hint }: Props) {
  return (
    <div className="space-y-1.5">
      <input
        type="date"
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={inputClass}
        style={{ ...fieldStyle, colorScheme: 'light', borderColor: invalid ? 'var(--wiz-rose)' : 'var(--wiz-border)' }}
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && (
        <p className="text-xs" style={{ color: invalid ? 'var(--wiz-rose)' : 'var(--wiz-muted)' }}>
          {hint}
        </p>
      )}
    </div>
  )
}
