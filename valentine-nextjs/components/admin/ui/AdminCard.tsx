import { cn } from '@/lib/infra/utils'
import type { LucideIcon } from 'lucide-react'
import { AdminTrendBadge } from './AdminTrendBadge'

interface AdminCardProps {
  label: string
  value: React.ReactNode
  sub?: string
  tooltip?: string
  icon?: LucideIcon
  className?: string
  trend?: { direction: 'up' | 'down'; value: string }
  children?: React.ReactNode
}

export function AdminCard({ label, value, sub, tooltip, icon: Icon, className, trend, children }: AdminCardProps) {
  return (
    <div
      className={cn(
        'glass rounded-xl p-5 transition-all duration-200 hover:shadow-md',
        className
      )}
      title={tooltip}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1 font-medium">
            {label}
          </p>
          <p className="text-3xl font-bold text-[var(--color-text)]">
            {typeof value === 'number' ? value.toLocaleString('pt-BR') : value}
          </p>
          <div className="flex items-center gap-2 mt-1">
            {sub && <p className="text-[var(--color-text-muted)] text-xs truncate">{sub}</p>}
            {trend && <AdminTrendBadge {...trend} />}
          </div>
        </div>
        {Icon && (
          <div className="p-2 rounded-lg bg-[var(--glass-bg-mid)] text-[var(--ori-rose-primary)] shrink-0">
            <Icon size={20} />
          </div>
        )}
      </div>
      {children}
    </div>
  )
}
