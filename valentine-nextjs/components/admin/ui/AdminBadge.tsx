import { cn } from '@/lib/infra/utils'

export type BadgeVariant =
  | 'active'
  | 'inactive'
  | 'pending'
  | 'approved'
  | 'failed'
  | 'warning'
  | 'admin'
  | 'user'
  | 'primary'
  | 'secondary'

const variantMap: Record<BadgeVariant, string> = {
  active:
    'bg-[rgba(105,234,203,0.15)] text-[#2A8B7A]',
  inactive:
    'bg-[rgba(255,203,107,0.15)] text-[#B8860B]',
  pending:
    'bg-[rgba(255,203,107,0.15)] text-[#B8860B]',
  approved:
    'bg-[rgba(212,115,126,0.15)] text-[#B86B8A]',
  failed:
    'bg-[rgba(255,107,107,0.15)] text-[#C94A4A]',
  warning:
    'bg-[rgba(212,160,74,0.15)] text-[#B8860B]',
  admin:
    'bg-[rgba(122,107,168,0.15)] text-[#7A6BA8]',
  user:
    'bg-[rgba(91,46,62,0.06)] text-[#7A7A8A]',
  primary:
    'bg-[rgba(244,201,210,0.30)] text-[#B86B8A]',
  secondary:
    'bg-[rgba(209,199,188,0.30)] text-[#5A5A6E]',
}

interface AdminBadgeProps {
  variant: BadgeVariant
  children: React.ReactNode
  className?: string
}

export function AdminBadge({ variant, children, className }: AdminBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantMap[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
