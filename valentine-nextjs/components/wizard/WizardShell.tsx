'use client'

import { cn } from '@/lib/utils'
import WizardHeader from './WizardHeader'
import OriPanel from './OriPanel'
import TornEdge from '@/components/ui/TornEdge'

interface Props {
  step: number
  totalSteps: number
  oriMessage?: string
  children: React.ReactNode
  onBack?: () => void
  onNext?: () => void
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
  oriMessage,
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
        <div className="max-w-5xl mx-auto">

          {/* Ori banner compacto no mobile */}
          {oriMessage && (
            <div
              className="lg:hidden mb-4 rounded-2xl px-4 py-3 flex items-start gap-3"
              style={{ backgroundColor: 'var(--wiz-ori-bg)' }}
            >
              <span className="text-base flex-shrink-0" style={{ color: 'var(--wiz-gold)' }}>✦</span>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--wiz-muted)', lineHeight: 1.65 }}>
                {oriMessage}
              </p>
            </div>
          )}

          {/* Layout de duas colunas no desktop */}
          <div className={cn(
            'flex flex-col gap-6',
            oriMessage ? 'lg:grid lg:grid-cols-[1fr_300px] lg:gap-8 lg:items-start' : ''
          )}>
            {/* Card do formulário */}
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
                      className="flex-1 rounded-xl py-3 text-sm font-medium border transition-all duration-200 hover:opacity-70"
                      style={{
                        borderColor: 'var(--wiz-border)',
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

            {/* Painel Ori — desktop apenas */}
            {oriMessage && (
              <div className="hidden lg:block">
                <OriPanel message={oriMessage} />
                <TornEdge position="bottom" fill="var(--wiz-ori-bg)" height={20} variant={1} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
