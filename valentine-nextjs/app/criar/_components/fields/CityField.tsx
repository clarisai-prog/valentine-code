'use client'

import { useId, useMemo, useRef, useState } from 'react'
import { inputClass, fieldStyle } from './fieldStyles'

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit?: () => void
  onSkip?: () => void
  ariaLabel: string
  placeholder?: string
}

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

// Autocomplete de cidade com dropdown PRÓPRIO (não <datalist>) e base IBGE
// (~5,5k municípios) carregada sob demanda (dynamic import) p/ não pesar o bundle.
// O valor segue TEXTO LIVRE ("Cidade, UF") porque o Céu do Primeiro Encontro
// geocodifica `cidade_encontro` via Nominatim — não pode virar id opaco.
export default function CityField({ value, onChange, onSubmit, onSkip, ariaLabel, placeholder }: Props) {
  const listId = useId()
  const [all, setAll] = useState<string[] | null>(null)
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const loadingRef = useRef(false)

  async function ensureLoaded() {
    if (all || loadingRef.current) return
    loadingRef.current = true
    try {
      const mod = await import('@/app/criar/_data/municipios-br')
      setAll(mod.MUNICIPIOS_BR)
    } catch {
      // offline / falha de chunk — degrada p/ texto livre (sem sugestões)
    }
  }

  const matches = useMemo(() => {
    const q = norm(value)
    if (!all || q.length < 2) return []
    const starts: string[] = []
    const contains: string[] = []
    for (const c of all) {
      const n = norm(c)
      if (n.startsWith(q)) starts.push(c)
      else if (n.includes(q)) contains.push(c)
      if (starts.length >= 8) break
    }
    return [...starts, ...contains].slice(0, 8)
  }, [all, value])

  // Esconde quando o valor já é exatamente a 1ª sugestão (acabou de escolher).
  const showList = open && matches.length > 0 && norm(value) !== norm(matches[0] ?? '')

  function pick(c: string) {
    onChange(c)
    setOpen(false)
    setHighlight(-1)
  }

  return (
    <div className="relative">
      <input
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-label={ariaLabel}
        placeholder={placeholder ?? 'Ex: São Paulo, Rio de Janeiro…'}
        maxLength={100}
        value={value}
        onFocus={() => { void ensureLoaded(); setOpen(true) }}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setHighlight(-1) }}
        onKeyDown={(e) => {
          if (showList && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault()
            const n = matches.length
            setHighlight((h) => (e.key === 'ArrowDown' ? (h + 1) % n : (h - 1 + n) % n))
            return
          }
          if (e.key === 'Enter') {
            e.preventDefault()
            if (showList && highlight >= 0) pick(matches[highlight])
            else onSubmit?.()
          }
          if (e.key === 'Escape') setOpen(false)
        }}
        className={inputClass}
        style={fieldStyle}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 left-0 right-0 mt-1 rounded-xl overflow-hidden max-h-60 overflow-y-auto shadow-lg"
          style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
        >
          {matches.map((c, i) => (
            <li
              key={c}
              role="option"
              aria-selected={i === highlight}
              onMouseDown={(e) => { e.preventDefault(); pick(c) }}
              onMouseEnter={() => setHighlight(i)}
              className="px-3 py-2 text-sm cursor-pointer transition-colors"
              style={{
                backgroundColor: i === highlight ? 'var(--wiz-rose-light)' : 'transparent',
                color: 'var(--wiz-text)',
              }}
            >
              {c}
            </li>
          ))}
        </ul>
      )}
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
