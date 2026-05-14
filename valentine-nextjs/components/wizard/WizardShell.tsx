'use client'

import { cn } from '@/lib/utils'

interface Props {
  step: number
  totalSteps: number
  title: string
  subtitle?: string
  children: React.ReactNode
  onBack?: () => void
  onNext?: () => void
  nextLabel?: string
  nextDisabled?: boolean
  loading?: boolean
}

export default function WizardShell({
  step,
  totalSteps,
  title,
  subtitle,
  children,
  onBack,
  onNext,
  nextLabel = 'Continuar →',
  nextDisabled = false,
  loading = false,
}: Props) {
  const percent = ((step - 1) / (totalSteps - 1)) * 100

  return (
    <div className="min-h-screen flex flex-col items-center justify-start pt-10 pb-32 px-4">
      {/* Progress */}
      <div className="w-full max-w-xl mb-8">
        <div className="flex justify-between text-xs text-white/40 mb-2">
          <span>Etapa {step} de {totalSteps}</span>
          <span>{Math.round(percent)}%</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-1.5">
          <div
            className="bg-pink-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-xl">
        <div className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-1">{title}</h2>
          {subtitle && <p className="text-white/50 text-sm mb-6">{subtitle}</p>}
          <div className="mt-4">{children}</div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-5">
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
              {loading ? 'Aguarde...' : nextLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
