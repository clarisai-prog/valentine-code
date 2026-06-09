'use client'

// Casca da pele NOVA — quiet luxury COM vida. Fundo vivo (blobs de cor que derivam),
// presença da Ori (orbe pulsante no header), progresso em traço líquido. Diverge do
// WizardShell atual (papel + TornEdge + coração). Tema via `wizard-theme` + `--wiz-*`.

import { motion } from 'framer-motion'
import { TOTAL_ATOS } from '@/app/criar-novo/_config/atos'
import FundoVivo from '@/app/criar-novo/_components/FundoVivo'
import OriOrbe from '@/app/criar-novo/_components/OriOrbe'

interface Props {
  atoIndex: number
  children: React.ReactNode
  onBack?: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const SPRING = { type: 'spring' as const, stiffness: 300, damping: 26 }

export default function WizardShellNovo({ atoIndex, children, onBack, onSaveDraft, saving }: Props) {
  return (
    <div className="wizard-theme pele-glass relative min-h-[100dvh] flex flex-col" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      <FundoVivo />

      {/* Header fino e contido — com a presença da Ori */}
      <header className="sticky top-0 z-30 px-5 md:px-8 py-3.5 flex items-center justify-between"
        style={{ backgroundColor: 'rgba(247,241,232,0.72)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-2.5">
          <OriOrbe size={26} />
          <span className="font-display text-base tracking-tight" style={{ color: 'var(--wiz-text)' }}>
            Espaço<span style={{ color: 'var(--wiz-rose)' }}>AmOri</span>
          </span>
        </div>

        {/* Progresso: traços líquidos por ato (1..TOTAL_ATOS; a abertura não conta) */}
        <div className="flex items-center gap-1.5" aria-label={`Ato ${atoIndex} de ${TOTAL_ATOS}`}>
          {Array.from({ length: TOTAL_ATOS }).map((_, i) => {
            const done = i + 1 <= atoIndex
            return (
              <motion.span
                key={i}
                className="h-1 rounded-full"
                initial={false}
                animate={{ width: done ? 26 : 8, backgroundColor: done ? 'var(--wiz-rose)' : 'var(--wiz-border)' }}
                transition={SPRING}
              />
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

      {/* Palco — respiro generoso, coluna editorial estreita.
          z-20 > Voltar (z-10): o dropdown do CityField (absolute z-20, preso neste
          contexto) precisa ficar acima do rodapé "Voltar", senão ele bloqueia o clique. */}
      <main className="relative z-20 flex-1 flex flex-col px-5 md:px-8">
        <div className="w-full max-w-xl mx-auto flex-1 flex flex-col">
          {children}
        </div>
      </main>

      {/* Voltar — discreto, fora do fluxo principal */}
      {onBack && (
        <div className="relative z-10 px-5 md:px-8 pb-6">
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
