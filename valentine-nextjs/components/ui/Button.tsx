'use client'

import Link from 'next/link'
import { cn } from '@/lib/infra/utils'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gold'
  size?: 'sm' | 'md' | 'lg'
  href?: string
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
}

export default function Button({
  variant = 'primary',
  size = 'md',
  href,
  icon,
  children,
  className,
  onClick,
  type = 'button',
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-body font-medium transition-all duration-200 ease-out'

  const sizes = {
    sm: 'h-10 px-5 text-sm',
    md: 'h-12 px-7 text-sm',
    lg: 'h-14 px-8 text-base',
  }

  const variants = {
    primary:
      'bg-primary text-on-primary shadow-cta hover:-translate-y-0.5 hover:shadow-glow-sm active:scale-[0.98]',
    secondary:
      'border border-glass-border bg-transparent text-on-surface hover:bg-glass-mid',
    outline:
      'border border-[1.5px] border-on-surface bg-transparent text-on-surface hover:bg-on-surface hover:text-bg',
    ghost:
      'bg-transparent text-primary hover:bg-primary-container',
    gold:
      'bg-gold text-[#0A0608] hover:bg-gold-dim hover:shadow-glow-gold active:scale-[0.98]',
  }

  const classes = cn(base, sizes[size], variants[variant], className)

  if (href) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {children}
        {icon}
      </Link>
    )
  }

  return (
    <button type={type} className={classes} onClick={onClick}>
      {children}
      {icon}
    </button>
  )
}
