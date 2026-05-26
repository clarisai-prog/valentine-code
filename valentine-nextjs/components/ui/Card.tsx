import { cn } from '@/lib/infra/utils'

interface CardProps {
  variant?: 'default' | 'elevated' | 'glass' | 'polaroid'
  rotation?: number
  children: React.ReactNode
  className?: string
}

export default function Card({
  variant = 'default',
  rotation = 0,
  children,
  className,
}: CardProps) {
  const base = 'rounded-2xl overflow-hidden'

  const variants = {
    default: 'bg-surface shadow-card p-6',
    elevated: 'bg-surface-container shadow-card-hover p-6',
    glass:
      'glass backdrop-blur-glass border border-glass-border p-6',
    polaroid:
      'bg-white p-3 pb-10 shadow-polaroid',
  }

  const style = rotation !== 0 ? { transform: `rotate(${rotation}deg)` } : undefined

  return (
    <div className={cn(base, variants[variant], className)} style={style}>
      {children}
    </div>
  )
}
