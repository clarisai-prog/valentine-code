'use client'

import Link from 'next/link'
import { AdminBadge } from './ui/AdminBadge'
import { AdminButton } from './ui/AdminButton'
import { Mail, Phone, Gift, CreditCard, ArrowRight, Lock } from 'lucide-react'

interface User {
  id: string
  email: string
  full_name: string | null
  telefone: string | null
  role: 'user' | 'admin'
  created_at: string
  updated_at: string | null
  presentes_count: number
  presentes_paid_count: number
  revenue: number
  is_banned?: boolean
}

interface Props {
  users: User[]
}

function Avatar({ name, email }: { name: string | null; email: string }) {
  const initials = (name || email)
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  const colors = ['#D18A9E', '#8B7CB3', '#2A8B7A', '#B8860B', '#C94A4A', '#5C8BD1']
  const color = colors[email.charCodeAt(0) % colors.length]
  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  )
}

export default function UserMobileCards({ users }: Props) {
  if (users.length === 0) return null

  return (
    <div className="flex flex-col gap-3 md:hidden">
      {users.map((u) => (
        <div
          key={u.id}
          className="glass rounded-xl p-4 flex items-start gap-3"
        >
          <Avatar name={u.full_name} email={u.email} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-[var(--color-text)] font-medium text-sm truncate">
                {u.full_name || '—'}
              </p>
              {u.is_banned && <Lock size={12} className="text-[#C94A4A]" />}
            </div>
            <div className="flex items-center gap-1 text-[var(--color-text-muted)] text-xs mb-2">
              <Mail size={10} />
              <span className="truncate">{u.email}</span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--color-text-variant)]">
              <span className="flex items-center gap-1">
                <Gift size={10} />
                {u.presentes_count} presentes
              </span>
              <span className={u.revenue > 0 ? 'text-[#2A8B7A] font-medium' : ''}>
                {u.revenue > 0
                  ? `R$ ${u.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                  : 'R$ 0,00'}
              </span>
              <AdminBadge variant={u.role === 'admin' ? 'admin' : 'user'}>
                {u.role}
              </AdminBadge>
            </div>
          </div>
          <AdminButton href={`/admin/usuarios/${u.id}`} variant="ghost" size="sm" className="shrink-0">
            <ArrowRight size={14} />
          </AdminButton>
        </div>
      ))}
    </div>
  )
}
