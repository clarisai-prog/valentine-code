import { cn } from '@/lib/infra/utils'

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('glass rounded-xl p-5 animate-pulse', className)}>
      <div className="h-3 w-20 bg-[var(--glass-bg-high)] rounded mb-3" />
      <div className="h-8 w-16 bg-[var(--glass-bg-high)] rounded" />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="glass rounded-xl overflow-hidden animate-pulse">
      <div className="h-10 bg-[var(--glass-bg-mid)] border-b border-[var(--glass-border)]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 bg-[var(--glass-bg-low)] border-b border-[var(--glass-border)]"
        />
      ))}
    </div>
  )
}

export function TextSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="animate-pulse space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-[var(--glass-bg-mid)] rounded"
          style={{ width: `${80 - i * 15}%` }}
        />
      ))}
    </div>
  )
}
