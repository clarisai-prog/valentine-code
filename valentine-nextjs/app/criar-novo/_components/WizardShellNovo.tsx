'use client'

// Casca da pele NOVA — quiet luxury / editorial. Diverge do WizardShell atual
// (card de papel + TornEdge + coração dourado): aqui o conteúdo respira direto
// sobre o fundo creme, com progresso em traço fino e tipografia contida.
// Tema reusado: classe `wizard-theme` + vars `--wiz-*` (app/globals.css).

import { TOTAL_ATOS } from '@/app/criar-novo/_config/atos'

interface Props {
  atoIndex: number
  children: React.ReactNode
  onBack?: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function WizardShellNovo({ atoIndex, children, onBack, onSaveDraft, saving }: Props) {
  return (
    <div className="wizard-theme min-h-screen flex flex-col" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      {/* Header fino e contido */}
      <header className="sticky top-0 z-30 px-5 md:px-8 py-4 flex items-center justify-between"
        style={{ backgroundColor: 'rgba(247,241,232,0.82)', backdropFilter: 'blur(10px)' }}>
        <span className="font-display text-base tracking-tight" style={{ color: 'var(--wiz-text)' }}>
          Espaço<span style={{ color: 'var(--wiz-rose)' }}>AmOri</span>
        </span>

        {/* Progresso: traços finos por ato (1..TOTAL_ATOS; a abertura não conta) */}
        <div className="flex items-center gap-1.5" aria-label={`Ato ${atoIndex} de ${TOTAL_ATOS}`}>
          {Array.from({ length: TOTAL_ATOS }).map((_, i) => {
            const n = i + 1
            const done = n <= atoIndex
            return (
              <span key={n} className="h-px transition-all duration-500" style={{
                width: done ? 28 : 16,
                backgroundColor: done ? 'var(--wiz-rose)' : 'var(--wiz-border)',
              }} />
            )
          })}
        </div>

        {onSaveDraft ? (
          <button onClick={onSaveDraft} disabled={saving}
            className="text-xs tracking-wide transition-opacity hover:opacity-60 disabled:opacity-40"
            style={{ color: 'var(--wiz-muted)' }}>
            {saving ? 'Salvando…' : 'Salvar'}
          </button>
        ) : <span className="w-10" />}
      </header>

      {/* Palco — respiro generoso, coluna editorial estreita */}
      <main className="flex-1 flex flex-col px-5 md:px-8">
        <div className="w-full max-w-xl mx-auto flex-1 flex flex-col">
          {children}
        </div>
      </main>

      {/* Voltar — discreto, fora do fluxo principal */}
      {onBack && (
        <div className="px-5 md:px-8 pb-6">
          <div className="w-full max-w-xl mx-auto">
            <button onClick={onBack}
              className="text-xs tracking-wide transition-opacity hover:opacity-60"
              style={{ color: 'var(--wiz-muted)' }}>
              ← Voltar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
