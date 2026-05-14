interface Props {
  emoji: string
  label: string
  value: string | number
  sub?: string
  highlight?: boolean
}

export default function StatCard({ emoji, label, value, sub, highlight }: Props) {
  return (
    <div className={`rounded-2xl p-5 flex flex-col gap-1 ${
      highlight ? 'bg-pink-500/20 border border-pink-500/40' : 'bg-white/5 border border-white/10'
    }`}>
      <div className="text-2xl">{emoji}</div>
      <p className="text-white/40 text-xs uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold ${ highlight ? 'text-pink-300' : 'text-white' }`}>
        {value}
      </p>
      {sub && <p className="text-white/30 text-xs">{sub}</p>}
    </div>
  )
}
