'use client'

import { cn } from '@/lib/utils'

interface Props {
  step: number
  totalSteps: number
  oriMessage?: string
  children: React.ReactNode
  onBack?: () => void
  onNext?: () => void
  onSaveDraft?: () => void
  nextLabel?: string
  nextDisabled?: boolean
  loading?: boolean
  saving?: boolean
}

export default function WizardShell({
  step,
  totalSteps,
  oriMessage,
  children,
  onBack,
  onNext,
  onSaveDraft,
  nextLabel = 'Continuar →',
  nextDisabled = false,
  loading = false,
  saving = false,
}: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-start pt-10 pb-32 px-4">
      {/* Dot progress */}
      <div className="flex items-center gap-2 mb-8">
        {Array.from({ length: totalSteps }, (_, i) => (
          <span
            key={i}
            className={cn(
              'transition-all duration-300',
              i + 1 === step
                ? 'w-6 h-2 rounded-full bg-pink-500'
                : i + 1 < step
                  ? 'w-2 h-2 rounded-full bg-pink-500/60'
                  : 'w-2 h-2 rounded-full bg-white/20'
            )}
          />
        ))}
        <span className="ml-3 text-xs text-white/40">
          {step}/{totalSteps}
        </span>
      </div>

      {/* Ori message */}
      {oriMessage && (
        <div className="w-full max-w-xl mb-6">
          <div className="flex gap-3 items-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex-shrink-0 flex items-center justify-center text-sm">
              ✦
            </div>
            <p className="text-sm text-white/60 italic leading-relaxed pt-1">{oriMessage}</p>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="w-full max-w-xl">
        <div className="glass rounded-2xl p-6 md:p-8">
          {children}
        </div>

        {/* Save / status row */}
        <div className="flex items-center justify-between mt-2 px-1 h-5">
          {saving ? (
            <p className="text-xs text-white/30">Salvando rascunho…</p>
          ) : onSaveDraft ? (
            <button
              onClick={onSaveDraft}
              className="text-xs text-white/25 hover:text-white/50 transition"
            >
              💾 Salvar rascunho
            </button>
          ) : (
            <span />
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-3">
          {onBack && (
            <button
              onClick={onBack}
              className="flex-1 border border-white/20 text-white/60 hover:text-white rounded-xl py-3 transition"
            >
              ← Voltar
            </button>
          )}
          {onNext && (
            <button
              onClick={onNext}
              disabled={nextDisabled || loading}
              className={cn(
                'flex-1 rounded-xl py-3 font-semibold transition',
                nextDisabled || loading
                  ? 'bg-white/10 text-white/30 cursor-not-allowed'
                  : 'bg-pink-500 hover:bg-pink-600 text-white shadow-lg shadow-pink-500/20'
              )}
            >
              {loading ? 'Aguarde…' : nextLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
