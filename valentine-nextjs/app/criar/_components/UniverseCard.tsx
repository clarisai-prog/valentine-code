'use client'

interface Props {
  emoji: string
  nome: string
  descricao: string
  bgColor: string
  selected: boolean
  isSecundario?: boolean
  onSelect: () => void
}

export default function UniverseCard({
  emoji,
  nome,
  descricao,
  bgColor,
  selected,
  isSecundario = false,
  onSelect,
}: Props) {
  return (
    <button
      onClick={onSelect}
      className="relative flex flex-col items-center text-center rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2"
      style={{
        minHeight: isSecundario ? 100 : 160,
        padding: isSecundario ? '12px 8px' : '16px 12px',
        backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-card)',
        borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
        borderWidth: selected ? 2 : 1,
        boxShadow: selected
          ? '0 4px 16px rgba(201, 122, 142, 0.25)'
          : '0 2px 8px rgba(0,0,0,0.04)',
      }}
    >
      {/* Checkmark badge */}
      {selected && (
        <span
          className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
          style={{ backgroundColor: 'var(--wiz-rose)' }}
        >
          ✓
        </span>
      )}

      {/* Ilustração (emoji placeholder — substituir por <Image> quando asset existir) */}
      <div
        className="flex items-center justify-center rounded-xl mb-2 flex-shrink-0"
        style={{
          width: isSecundario ? 48 : 72,
          height: isSecundario ? 48 : 72,
          backgroundColor: bgColor,
          fontSize: isSecundario ? 22 : 32,
        }}
      >
        {emoji}
      </div>

      {/* Nome */}
      <p
        className="font-medium leading-tight"
        style={{
          fontSize: isSecundario ? 11 : 13,
          color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)',
        }}
      >
        {nome}
      </p>

      {/* Descrição — só nos cards grandes */}
      {!isSecundario && (
        <p
          className="mt-1 leading-snug"
          style={{
            fontSize: 11,
            color: selected ? 'var(--wiz-rose)' : 'var(--wiz-muted)',
          }}
        >
          {descricao}
        </p>
      )}
    </button>
  )
}
