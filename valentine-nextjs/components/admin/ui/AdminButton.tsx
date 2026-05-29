'use client'

import { cn } from '@/lib/infra/utils'
import Link from 'next/link'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--ori-rose-primary)] text-white hover:bg-[var(--ori-rose-dark)] shadow-sm',
  secondary:
    'bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--ori-border)] hover:bg-[var(--color-surface-dim)]',
  ghost:
    'bg-transparent text-[var(--color-text-variant)] hover:bg-[var(--glass-bg-low)] hover:text-[var(--color-text)]',
  danger:
    'bg-[rgba(255,107,107,0.10)] text-[#C94A4A] hover:bg-[rgba(255,107,107,0.20)]',
}

interface AdminButtonProps {
  variant?: ButtonVariant
  size?: 'sm' | 'md'
  href?: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
}

export function AdminButton({
  variant = 'secondary',
  size = 'md',
  href,
  children,
  className,
  onClick,
  type = 'button',
  disabled,
}: AdminButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 active:scale-95',
    size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
    variantClasses[variant],
    disabled && 'opacity-50 cursor-not-allowed',
    className
  )

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} onClick={onClick} className={classes} disabled={disabled}>
      {children}
    </button>
  )
}
