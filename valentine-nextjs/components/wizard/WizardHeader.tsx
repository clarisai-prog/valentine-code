'use client'

import { Bookmark, Eye } from 'lucide-react'

interface Props {
  step: number
  totalSteps: number
  onSaveDraft?: () => void
  onPreview?: () => void
  saving?: boolean
}

export default function WizardHeader({ step, totalSteps, onSaveDraft, onPreview, saving }: Props) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-4 md:px-8 border-b"
      style={{
        backgroundColor: 'var(--wiz-card, #FFFFFF)',
        borderColor: 'var(--wiz-border, #E8D9CC)',
      }}
    >
      {/* Logo */}
      <a
        href="https://www.espacoamori.com"
        className="flex items-center gap-1.5 font-display font-semibold text-lg tracking-tight"
        style={{ color: 'var(--wiz-text, #1A0A10)' }}
      >
        Espaço
        <span style={{ color: 'var(--wiz-rose, #C97A8E)' }}>AmOri</span>
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-2 h-2 -mt-3" style={{ color: 'var(--wiz-gold, #D4A853)' }}>
          <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
        </svg>
      </a>

      {/* Progress center */}
      <div className="flex items-center gap-3">
        <span className="hidden sm:inline text-xs font-medium" style={{ color: 'var(--wiz-muted, #7A7A8A)' }}>
          Etapa {step} de {totalSteps}
        </span>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSteps }, (_, i) => {
            const done = i + 1 < step
            const current = i + 1 === step
            return (
              <span
                key={i}
                className="transition-all duration-300"
                style={{
                  display: 'block',
                  width: current ? 20 : 8,
                  height: 8,
                  borderRadius: 9999,
                  backgroundColor: done || current
                    ? 'var(--wiz-rose, #C97A8E)'
                    : 'var(--wiz-border, #E8D9CC)',
                }}
              />
            )
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {saving ? (
          <span className="text-xs" style={{ color: 'var(--wiz-muted, #7A7A8A)' }}>Salvando…</span>
        ) : onSaveDraft ? (
          <>
            {/* Desktop: texto + ícone */}
            <button
              onClick={onSaveDraft}
              className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all duration-200 hover:opacity-80"
              style={{
                color: 'var(--wiz-muted, #7A7A8A)',
                borderColor: 'var(--wiz-border, #E8D9CC)',
              }}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Salvar rascunho
            </button>
            {/* Mobile: ícone apenas, 44px touch target */}
            <button
              onClick={onSaveDraft}
              className="sm:hidden flex items-center justify-center w-11 h-11 rounded-full border transition-all duration-200 hover:opacity-80"
              style={{
                color: 'var(--wiz-muted, #7A7A8A)',
                borderColor: 'var(--wiz-border, #E8D9CC)',
              }}
              aria-label="Salvar rascunho"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </>
        ) : null}

        {onPreview && (
          <button
            onClick={onPreview}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all duration-200 hover:opacity-80"
            style={{
              color: 'var(--wiz-rose, #C97A8E)',
              borderColor: 'var(--wiz-rose-light, #F0C4CF)',
              backgroundColor: 'transparent',
            }}
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pré-visualizar</span>
          </button>
        )}
      </div>
    </header>
  )
}
