'use client'

import { inputClass, fieldStyle } from './fieldStyles'

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  onSkip?: () => void               // ausente => campo obrigatório
  ariaLabel: string
  placeholder?: string
  multiline?: boolean
  maxLength?: number
  sendLabel?: string
  autoFocusRef?: React.Ref<HTMLInputElement & HTMLTextAreaElement>
}

// Campo de texto (uma linha ou textarea) com botão Enviar e "pular" opcional.
// Enter envia (Shift+Enter quebra linha no multiline). Quando não há onSkip o
// campo é obrigatório e o Enviar fica desabilitado enquanto estiver vazio (#4).
export default function TextFieldComSkip({
  value, onChange, onSubmit, onSkip, ariaLabel, placeholder,
  multiline = false, maxLength = 200, sendLabel = 'Enviar →',
}: Props) {
  const isEmpty = value.trim().length === 0
  const required = !onSkip

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (!multiline || !e.shiftKey)) {
      e.preventDefault()
      if (!isEmpty) onSubmit()
    }
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        {multiline ? (
          <textarea
            rows={3}
            aria-label={ariaLabel}
            placeholder={placeholder}
            maxLength={maxLength}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className={inputClass + ' resize-none'}
            style={fieldStyle}
          />
        ) : (
          <input
            type="text"
            aria-label={ariaLabel}
            placeholder={placeholder}
            maxLength={maxLength}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className={inputClass}
            style={fieldStyle}
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        {multiline ? (
          <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{value.length}/{maxLength}</span>
        ) : <span />}
        <div className="flex items-center gap-2">
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="text-xs px-3 py-1.5 rounded-md transition-all hover:opacity-70"
              style={{ color: 'var(--wiz-muted)' }}
            >
              pular
            </button>
          )}
          <button
            type="button"
            onClick={onSubmit}
            disabled={isEmpty}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5"
            style={{
              backgroundColor: isEmpty ? 'var(--wiz-border)' : 'var(--wiz-rose)',
              color: isEmpty ? 'var(--wiz-muted)' : '#FFFFFF',
              boxShadow: isEmpty ? 'none' : '0 4px 16px rgba(201, 122, 142, 0.35)',
            }}
          >
            {required && isEmpty ? 'Preencha para continuar' : sendLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
