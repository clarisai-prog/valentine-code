import { cn } from '@/lib/infra/utils'
import type { LucideIcon } from 'lucide-react'

interface AdminCardProps {
  label: string
  value: string | number
  sub?: string
  tooltip?: string
  icon?: LucideIcon
  className?: string
}

export function AdminCard({ label, value, sub, tooltip, icon: Icon, className }: AdminCardProps) {
  return (
    <div
      className={cn(
        'glass rounded-xl p-5 transition-all duration-200 hover:shadow-md',
        className
      )}
      title={tooltip}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1 font-medium">
            {label}
          </p>
          <p className="text-3xl font-bold text-[var(--color-text)]">
            {typeof value === 'number' ? value.toLocaleString('pt-BR') : value}
          </p>
          {sub && (
            <p className="text-[var(--color-text-muted)] text-xs mt-1">{sub}</p>
          )}
        </div>
        {Icon && (
          <div className="p-2 rounded-lg bg-[var(--glass-bg-mid)] text-[var(--ori-rose-primary)]">
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  )
}
