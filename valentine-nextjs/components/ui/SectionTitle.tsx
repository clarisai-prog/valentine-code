import { cn } from '@/lib/infra/utils'

interface SectionTitleProps {
  title: string
  subtitle?: string
  decorator?: 'stars' | 'hearts' | 'none'
  className?: string
  light?: boolean
}

function Star4pt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn('w-3 h-3', className)}
    >
      <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
    </svg>
  )
}

function Heart({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn('w-3 h-3', className)}
    >
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  )
}

export default function SectionTitle({
  title,
  subtitle,
  decorator = 'stars',
  className,
  light = false,
}: SectionTitleProps) {
  const textColor = light ? 'text-white' : 'text-on-surface'
  const mutedColor = light ? 'text-white/60' : 'text-on-surface-muted'

  const Decorator = decorator === 'stars' ? Star4pt : Heart
  const decoratorColor = decorator === 'stars' ? 'text-gold' : 'text-primary'

  return (
    <div className={cn('text-center', className)}>
      <div className="flex items-center justify-center gap-3">
        {decorator !== 'none' && (
          <Decorator className={decoratorColor} />
        )}
        <h2
          className={cn(
            'font-display text-section',
            textColor
          )}
        >
          {title}
        </h2>
        {decorator !== 'none' && (
          <Decorator className={decoratorColor} />
        )}
      </div>
      {subtitle && (
        <p className={cn('mt-2 font-body text-sm', mutedColor)}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
