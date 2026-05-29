import { ArrowUp, ArrowDown } from 'lucide-react'

interface Props {
  direction: 'up' | 'down'
  value: string
}

export function AdminTrendBadge({ direction, value }: Props) {
  const isUp = direction === 'up'
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-medium ${
        isUp ? 'text-[#2A8B7A]' : 'text-[#C94A4A]'
      }`}
    >
      {isUp ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
      {value}
    </span>
  )
}
