'use client'

// Área de composição (rodapé do chat): o "campo de resposta" abaixo do
// transcript. Padroniza a moldura (borda superior + espaçamento) e expõe uma
// ação de avançar SEMPRE presente (#1) — desabilitada enquanto os obrigatórios
// não estão completos, em vez de sumir e prender o usuário.
interface Props {
  children?: React.ReactNode
  onAdvance?: () => void
  canAdvance?: boolean
  advanceLabel?: string
}

export default function ChatComposer({ children, onAdvance, canAdvance = true, advanceLabel = 'Continuar →' }: Props) {
  return (
    <div className="pt-3 border-t space-y-4" style={{ borderColor: 'var(--wiz-border)' }}>
      {children}
      {onAdvance && (
        <button
          type="button"
          onClick={onAdvance}
          disabled={!canAdvance}
          className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed hover:-translate-y-0.5"
          style={{
            backgroundColor: canAdvance ? 'var(--wiz-rose)' : 'var(--wiz-border)',
            color: canAdvance ? '#FFFFFF' : 'var(--wiz-muted)',
            boxShadow: canAdvance ? '0 4px 16px rgba(201, 122, 142, 0.35)' : 'none',
            opacity: canAdvance ? 1 : 0.6,
          }}
        >
          {advanceLabel}
        </button>
      )}
    </div>
  )
}
