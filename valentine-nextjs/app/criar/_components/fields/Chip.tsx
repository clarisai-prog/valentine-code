'use client'

// Primitivos visuais da etapa Universo (antes inline no StepUniverso):
// Chip (seleção de texto), MoodChip (com emoji) e SectionLabel.

interface ChipProps {
  label: string
  selected: boolean
  onClick: () => void
}

export function Chip({ label, selected, onClick }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className="px-3.5 py-2.5 rounded-full text-sm border transition-all duration-150 min-h-[44px]"
      style={{
        backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
        borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
        color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
        fontWeight: selected ? 600 : 400,
      }}
    >
      {label}
    </button>
  )
}

interface MoodChipProps {
  emoji: string
  label: string
  selected: boolean
  onClick: () => void
}

export function MoodChip({ emoji, label, selected, onClick }: MoodChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm transition-all duration-150 min-h-[44px]"
      style={{
        backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
        borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
        color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
        fontWeight: selected ? 600 : 400,
      }}
    >
      <span aria-hidden>{emoji}</span>
      <span>{label}</span>
    </button>
  )
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}>
      {children}
    </p>
  )
}
