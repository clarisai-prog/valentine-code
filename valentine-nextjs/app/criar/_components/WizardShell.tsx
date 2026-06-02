'use client'

import { cn } from '@/lib/infra/utils'
import WizardHeader from './WizardHeader'
import TornEdge from '@/components/ui/TornEdge'

interface Props {
  step: number
  totalSteps: number
  children: React.ReactNode
  onBack?: () => void
  onNext?: () => void | Promise<void>
  onSaveDraft?: () => void
  onPreview?: () => void
  nextLabel?: string
  nextDisabled?: boolean
  loading?: boolean
  saving?: boolean
}

export default function WizardShell({
  step,
  totalSteps,
  children,
  onBack,
  onNext,
  onSaveDraft,
  onPreview,
  nextLabel = 'Continuar →',
  nextDisabled = false,
  loading = false,
  saving = false,
}: Props) {
  return (
    <div className="wizard-theme min-h-screen" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      <WizardHeader
        step={step}
        totalSteps={totalSteps}
        onSaveDraft={onSaveDraft}
        onPreview={onPreview}
        saving={saving}
      />

      {/* Main content — offset para o header fixo */}
      <div className="pt-20 pb-16 px-4 md:px-6">
        <div className="max-w-2xl mx-auto">
          {/* Card do formulário (coluna única — o painel "Dica do Ori" foi removido) */}
          <div>
              <div
                className="rounded-t-2xl p-6 md:p-8"
                style={{
                  backgroundColor: 'var(--wiz-card)',
                  boxShadow: '0 4px 32px rgba(201, 122, 142, 0.10)',
                }}
              >
                {children}

                {/* Divisor dourado */}
                <div className="my-6 flex items-center gap-3">
                  <div className="flex-1 h-px" style={{ backgroundColor: 'var(--wiz-border)' }} />
                  <span style={{ color: 'var(--wiz-gold)', fontSize: 14 }}>♥</span>
                  <div className="flex-1 h-px" style={{ backgroundColor: 'var(--wiz-border)' }} />
                </div>

                {/* Navegação */}
                <div className="flex gap-3">
                  {onBack && (
                    <button
                      onClick={onBack}
                      className="rounded-xl px-5 py-2.5 text-xs font-medium transition-all duration-200 hover:opacity-70"
                      style={{
                        color: 'var(--wiz-muted)',
                        backgroundColor: 'transparent',
                      }}
                    >
                      ← Voltar
                    </button>
                  )}
                  {onNext && (
                    <button
                      onClick={onNext}
                      disabled={nextDisabled || loading}
                      className={cn(
                        'flex-1 rounded-xl py-3 text-sm font-semibold text-white transition-all duration-200',
                        nextDisabled || loading
                          ? 'cursor-not-allowed opacity-40'
                          : 'hover:-translate-y-0.5'
                      )}
                      style={{
                        backgroundColor: nextDisabled || loading
                          ? 'var(--wiz-border)'
                          : 'var(--wiz-rose)',
                        color: nextDisabled || loading ? 'var(--wiz-muted)' : '#FFFFFF',
                        boxShadow: nextDisabled || loading
                          ? 'none'
                          : '0 4px 16px rgba(201, 122, 142, 0.35)',
                      }}
                    >
                      {loading ? 'Aguarde…' : nextLabel}
                    </button>
                  )}
                </div>
              </div>
              <TornEdge position="bottom" fill="var(--wiz-card)" height={28} variant={2} />
            </div>
        </div>
      </div>
    </div>
  )
}
