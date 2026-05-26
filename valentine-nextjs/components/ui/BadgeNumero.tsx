import { cn } from '@/lib/infra/utils'

interface BadgeNumeroProps {
  number: number
  className?: string
}

export default function BadgeNumero({ number, className }: BadgeNumeroProps) {
  return (
    <div
      className={cn(
        'absolute -top-3.5 left-1/2 -translate-x-1/2',
        'w-7 h-7 rounded-full bg-primary text-white',
        'flex items-center justify-center',
        'font-body font-bold text-sm',
        'border-2 border-surface shadow-badge',
        className
      )}
    >
      {number}
    </div>
  )
}
