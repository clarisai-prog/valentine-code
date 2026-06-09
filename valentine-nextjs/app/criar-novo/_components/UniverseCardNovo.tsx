'use client'

// Card de universo da pele NOVA — quiet luxury, sem emoji, sem quadrado saturado.
// Ícone de linha monocromático (Lucide) + nome serif + descrição. Reusa só os DADOS.
import type { LucideIcon } from 'lucide-react'

interface Props {
  Icon: LucideIcon
  nome: string
  descricao: string
  selected: boolean
  onSelect: () => void
}

export default function UniverseCardNovo({ Icon, nome, descricao, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className="relative flex flex-col items-center text-center rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2"
      style={{
        minHeight: 152,
        padding: '22px 14px 18px',
        backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-card)',
        borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
        borderWidth: 1,
        boxShadow: selected ? '0 6px 20px rgba(201,122,142,0.22)' : '0 2px 10px rgba(60,30,40,0.05)',
      }}
    >
      {/* check de linha, discreto (sem badge sólido infantil) */}
      {selected && (
        <span className="absolute top-2.5 right-2.5" style={{ color: 'var(--wiz-rose)' }} aria-hidden>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
      )}

      <Icon
        size={30}
        strokeWidth={1.4}
        className="mb-3 transition-colors"
        style={{ color: 'var(--wiz-rose-dark)', opacity: selected ? 1 : 0.55 }}
        aria-hidden
      />

      <p className="font-display leading-tight" style={{ fontSize: 14, color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>
        {nome}
      </p>
      <p className="mt-1 leading-snug" style={{ fontSize: 11, color: selected ? 'var(--wiz-rose)' : 'var(--wiz-muted)' }}>
        {descricao}
      </p>
    </button>
  )
}
