// Estilo compartilhado dos campos do wizard (tema wizard-theme via CSS vars).
import type { CSSProperties } from 'react'

export const inputClass = 'w-full rounded-xl px-4 py-3 text-sm outline-none transition-all'

export const fieldStyle: CSSProperties = {
  backgroundColor: 'var(--wiz-input-bg)',
  border: '1.5px solid var(--wiz-border)',
  color: 'var(--wiz-text)',
}
