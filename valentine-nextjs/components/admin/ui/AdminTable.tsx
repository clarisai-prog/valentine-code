import { cn } from '@/lib/infra/utils'

/* ─── Composable Table (Server Component friendly) ─────────────────────── */

export function AdminTable({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('glass rounded-xl overflow-hidden', className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  )
}

export function AdminTableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-[var(--glass-border)] text-[var(--color-text-muted)] text-xs uppercase tracking-wider">
        {children}
      </tr>
    </thead>
  )
}

export function AdminTableBody({ children }: { children: React.ReactNode }) {
  return <tbody>{children}</tbody>
}

export function AdminTableRow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <tr
      className={cn(
        'border-b border-[var(--glass-border)] transition-colors hover:bg-[var(--glass-bg-low)]',
        className
      )}
    >
      {children}
    </tr>
  )
}

export function AdminTableCell({
  children,
  className,
  align = 'left',
}: {
  children?: React.ReactNode
  className?: string
  align?: 'left' | 'right' | 'center'
}) {
  return (
    <td
      className={cn(
        'px-4 py-3',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
    >
      {children}
    </td>
  )
}

export function AdminTableHeaderCell({
  children,
  className,
  align = 'left',
}: {
  children?: React.ReactNode
  className?: string
  align?: 'left' | 'right' | 'center'
}) {
  return (
    <th
      className={cn(
        'px-4 py-3 font-medium',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
    >
      {children}
    </th>
  )
}

/* ─── Empty State ────────────────────────────────────────────────────────── */

export function AdminTableEmpty({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="text-center py-10">
      <p className="text-[var(--color-text)] font-medium mb-1">{title}</p>
      <p className="text-[var(--color-text-muted)] text-sm">{description}</p>
    </div>
  )
}
