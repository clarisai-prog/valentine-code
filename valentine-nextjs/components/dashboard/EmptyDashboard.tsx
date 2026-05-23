import Link from 'next/link'

export default function EmptyDashboard() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-6 gap-6">
      <div className="text-7xl animate-heartbeat">💌</div>
      <h2
        className="font-display font-bold text-2xl"
        style={{ color: 'var(--wiz-text)' }}
      >
        Nenhuma experiência ainda
      </h2>
      <p className="max-w-xs text-sm leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
        Você ainda não criou nenhuma página. Crie a sua primeira e ela aparecerá aqui automaticamente.
      </p>
      <Link
        href="/criar"
        className="px-8 py-3 rounded-full font-semibold text-white transition hover:-translate-y-0.5"
        style={{
          backgroundColor: 'var(--wiz-rose)',
          boxShadow: '0 4px 16px rgba(201,122,142,0.35)',
        }}
      >
        ✨ Criar minha primeira página
      </Link>
    </div>
  )
}
