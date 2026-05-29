'use client'

import Link from 'next/link'
import { AdminBadge } from './ui/AdminBadge'
import { AdminButton } from './ui/AdminButton'
import UserAvatar from './ui/UserAvatar'
import { Mail, Gift, ArrowRight, Lock, BadgeCheck } from 'lucide-react'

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
  email_confirmed: boolean
  last_sign_in_at: string | null
}

interface Props {
  users: User[]
}

function statusBadge(u: User) {
  if (u.is_banned) return <AdminBadge variant="failed">Bloqueado</AdminBadge>
  if (!u.email_confirmed) return <AdminBadge variant="warning">Email pendente</AdminBadge>
  const days = u.last_sign_in_at
    ? (Date.now() - new Date(u.last_sign_in_at).getTime()) / (1000 * 60 * 60 * 24)
    : Infinity
  return days <= 30
    ? <AdminBadge variant="active">Ativo</AdminBadge>
    : <AdminBadge variant="inactive">Inativo</AdminBadge>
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
          <UserAvatar name={u.full_name} email={u.email} size="lg" />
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
              {u.email_confirmed && (
                <BadgeCheck size={11} className="text-[#2A8B7A] shrink-0" aria-label="Email verificado" />
              )}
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
              {statusBadge(u)}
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
