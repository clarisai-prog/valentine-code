// Andaime (F4) da pele NOVA do wizard. Placeholder — a experiência real (atos
// P1–P9 da narrativa, reusando useWizard/useWizardPersistence/useWizardChat/
// useConversationFlow por import) entra na F5. Não toca o /criar vivo.
//
// Auth: a rota foi adicionada ao array PROTECTED em middleware.ts (mesmo guard
// do /criar). Governança do workstream em ./_memoria/.
export default function CriarNovoPage() {
  return (
    <div
      className="wizard-theme min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: 'var(--wiz-bg)' }}
    >
      <div className="text-center space-y-3">
        <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--wiz-muted)' }}>
          Espaço AmOri
        </p>
        <h1 className="font-display text-2xl" style={{ color: 'var(--wiz-text)' }}>
          Wizard — pele nova
        </h1>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          Andaime (F4). A experiência nova entra na F5.
        </p>
      </div>
    </div>
  )
}
