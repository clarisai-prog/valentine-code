'use client'

// Stub navegável dos atos ainda não implementados (F5 em progresso). Mantém o
// fluxo/persistência funcionando ponta-a-ponta enquanto cada ato real é construído.
// Substituível 1:1 por AtoHistoria / AtoUniverso / AtoConstrucao.

import WizardShellNovo from '@/app/criar-novo/_components/WizardShellNovo'

interface Props {
  atoIndex: number
  titulo: string
  descricao: string
  nextLabel?: string
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function AtoStub({ atoIndex, titulo, descricao, nextLabel = 'Continuar →', onNext, onBack, onSaveDraft, saving }: Props) {
  return (
    <WizardShellNovo atoIndex={atoIndex} onBack={onBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
        <p className="text-[11px] uppercase tracking-[0.3em] mb-4" style={{ color: 'var(--wiz-muted)' }}>
          Ato {atoIndex}
        </p>
        <h2 className="font-display text-2xl mb-3" style={{ color: 'var(--wiz-text)' }}>{titulo}</h2>
        <p className="text-sm max-w-xs leading-relaxed mb-3" style={{ color: 'var(--wiz-muted)' }}>{descricao}</p>
        <p className="text-[11px] uppercase tracking-widest mb-10" style={{ color: 'var(--wiz-gold)' }}>
          em construção
        </p>
        <button
          onClick={onNext}
          disabled={saving}
          className="rounded-full px-8 py-3 text-sm font-medium text-white transition-transform active:scale-[0.98] hover:-translate-y-0.5 disabled:opacity-40"
          style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 8px 30px rgba(201,122,142,0.28)' }}
        >
          {saving ? 'Salvando…' : nextLabel}
        </button>
      </div>
    </WizardShellNovo>
  )
}
