'use client'

interface Props {
  message: string
}

export default function OriPanel({ message }: Props) {
  return (
    <div
      className="relative rounded-t-2xl p-6 pt-8"
      style={{
        backgroundColor: 'var(--wiz-ori-bg, #EDE8F5)',
        position: 'sticky',
        top: '88px',
      }}
    >
      {/* Fita adesiva decorativa */}
      <div
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 rounded-sm opacity-60"
        style={{ backgroundColor: 'var(--wiz-rose-light, #F0C4CF)' }}
      />

      {/* Badge dourado */}
      <div className="flex items-center justify-center gap-1.5 mb-4">
        <span style={{ color: 'var(--wiz-gold, #D4A853)' }}>✦</span>
        <span
          className="font-display text-sm font-semibold"
          style={{ color: 'var(--wiz-text, #1A0A10)' }}
        >
          Dica do Ori
        </span>
        <span style={{ color: 'var(--wiz-gold, #D4A853)' }}>✦</span>
      </div>

      {/* Mascote placeholder (substituir por PNG quando asset existir) */}
      <div className="flex justify-center mb-4">
        <div
          className="w-24 h-28 rounded-2xl flex items-center justify-center text-4xl"
          style={{ backgroundColor: 'var(--wiz-rose-light, #F0C4CF)' }}
          aria-hidden
        >
          ✨
        </div>
      </div>

      {/* Mensagem */}
      <p
        className="text-sm text-center leading-relaxed"
        style={{ color: 'var(--wiz-muted, #7A7A8A)', lineHeight: 1.65 }}
      >
        {message}
      </p>

      {/* Corações decorativos */}
      <div
        className="flex justify-center gap-2 mt-4 text-xs"
        style={{ color: 'var(--wiz-rose-light, #F0C4CF)' }}
      >
        ♡ ♡ ♡
      </div>
    </div>
  )
}
