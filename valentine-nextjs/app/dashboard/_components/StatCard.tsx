interface Props {
  emoji: string
  label: string
  value: string | number
  sub?: string
  highlight?: boolean
}

export default function StatCard({ emoji, label, value, sub, highlight }: Props) {
  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-1"
      style={{
        backgroundColor: highlight ? 'var(--wiz-rose-light)' : 'var(--wiz-card)',
        border: `1px solid ${highlight ? 'var(--wiz-rose)' : 'var(--wiz-border)'}`,
        boxShadow: highlight
          ? '0 4px 16px rgba(201,122,142,0.18)'
          : '0 2px 8px rgba(0,0,0,0.04)',
      }}
    >
      <div className="text-2xl">{emoji}</div>
      <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}>
        {label}
      </p>
      <p className="text-2xl font-bold" style={{ color: highlight ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>
        {value}
      </p>
      {sub && <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{sub}</p>}
    </div>
  )
}
