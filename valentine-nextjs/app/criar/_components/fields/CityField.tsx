'use client'

import { useId } from 'react'
import { inputClass, fieldStyle } from './fieldStyles'
import { CIDADES_BR } from '@/app/criar/_data/cidades-br'

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit?: () => void
  onSkip?: () => void
  ariaLabel: string
  placeholder?: string
}

// #7 — campo de cidade com autocomplete via <datalist>. O valor permanece texto
// livre (nome da cidade em string) porque a geração do "Céu do Primeiro Encontro"
// geocodifica `cidade_encontro` via Nominatim/OSM — não pode virar id opaco.
export default function CityField({ value, onChange, onSubmit, onSkip, ariaLabel, placeholder }: Props) {
  const listId = useId()
  return (
    <div className="relative">
      <input
        type="text"
        list={listId}
        aria-label={ariaLabel}
        placeholder={placeholder ?? 'Ex: São Paulo, Rio de Janeiro…'}
        maxLength={100}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.() } }}
        className={inputClass}
        style={fieldStyle}
      />
      <datalist id={listId}>
        {CIDADES_BR.map((c) => <option key={c} value={c} />)}
      </datalist>
      {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded-md transition-all hover:opacity-70"
          style={{ color: 'var(--wiz-muted)' }}
        >
          pular
        </button>
      )}
    </div>
  )
}
