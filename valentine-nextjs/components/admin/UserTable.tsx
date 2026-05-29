'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from './ui/AdminTable'
import { AdminBadge } from './ui/AdminBadge'
import { AdminButton } from './ui/AdminButton'
import { Mail, Phone, Gift, CreditCard, ChevronDown, Eye, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react'

interface User {
  id: string
  email: string
  full_name: string | null
  telefone: string | null
  role: 'user' | 'admin'
  metadata: unknown
  nasc_dia_mes: string | null
  created_at: string
  updated_at: string | null
  presentes_count: number
  presentes_paid_count: number
  revenue: number
  plan: string
}

interface Props {
  users: User[]
  sortBy: string
  sortOrder: 'asc' | 'desc'
  buildHref: (page: number, overrides?: Record<string, string>) => string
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
      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  )
}

function RoleBadge({ role }: { role: string }) {
  const variants: Record<string, 'admin' | 'user' | 'primary' | 'secondary'> = {
    admin: 'admin',
    user: 'user',
  }
  return <AdminBadge variant={variants[role] ?? 'secondary'}>{role}</AdminBadge>
}

function StatusBadge({ updatedAt }: { updatedAt: string | null }) {
  if (!updatedAt) return <AdminBadge variant="inactive">Inativo</AdminBadge>
  const daysSinceUpdate = (Date.now() - new Date(updatedAt).getTime()) / (1000 * 60 * 60 * 24)
  if (daysSinceUpdate <= 30) return <AdminBadge variant="active">Ativo</AdminBadge>
  return <AdminBadge variant="inactive">Inativo</AdminBadge>
}

function LastLogin({ updatedAt }: { updatedAt: string | null }) {
  if (!updatedAt) return <span className="text-[var(--color-text-muted)] text-xs">nunca</span>
  const date = new Date(updatedAt)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffHours = diffMs / (1000 * 60 * 60)
  const diffDays = diffHours / 24

  let label = ''
  if (diffHours < 1) label = 'agora'
  else if (diffHours < 24) label = `há ${Math.floor(diffHours)}h`
  else if (diffDays < 2) label = 'ontem'
  else if (diffDays < 7) label = `há ${Math.floor(diffDays)} dias`
  else label = date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })

  return <span className="text-[var(--color-text-muted)] text-xs">{label}</span>
}

function ActionsDropdown({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 rounded-md hover:bg-[var(--glass-bg-low)] text-[var(--color-text-muted)] transition-colors"
      >
        <ChevronDown size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-48 bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg shadow-lg z-20 py-1">
            <Link
              href={`/admin/usuarios/${userId}`}
              className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors"
              onClick={() => setOpen(false)}
            >
              <Eye size={14} /> Ver perfil
            </Link>
            <Link
              href={`/admin/projetos?q=${userId}`}
              className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors"
              onClick={() => setOpen(false)}
            >
              <Gift size={14} /> Ver presentes
            </Link>
            <Link
              href={`/admin/pagamentos?q=${userId}`}
              className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors"
              onClick={() => setOpen(false)}
            >
              <CreditCard size={14} /> Ver pagamentos
            </Link>
          </div>
        </>
      )}
    </div>
  )
}

function SortHeader({ label, field, sortBy, sortOrder, buildHref }: {
  label: string
  field: string
  sortBy: string
  sortOrder: 'asc' | 'desc'
  buildHref: (page: number, overrides?: Record<string, string>) => string
}) {
  const isActive = sortBy === field
  const nextOrder = isActive && sortOrder === 'asc' ? 'desc' : 'asc'

  return (
    <AdminTableHeaderCell>
      <Link
        href={buildHref(1, { sortBy: field, sortOrder: nextOrder })}
        className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
      >
        {label}
        {isActive && (
          sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
        )}
      </Link>
    </AdminTableHeaderCell>
  )
}

export default function UserTable({ users, sortBy, sortOrder, buildHref }: Props) {
  if (users.length === 0) {
    return (
      <AdminTableEmpty
        title="Nenhum usuário encontrado"
        description="Tente ajustar os filtros de busca."
      />
    )
  }

  return (
    <AdminTable>
      <AdminTableHead>
        <SortHeader label="Usuário" field="full_name" sortBy={sortBy} sortOrder={sortOrder} buildHref={buildHref} />
        <AdminTableHeaderCell>Contato</AdminTableHeaderCell>
        <AdminTableHeaderCell>Role</AdminTableHeaderCell>
        <SortHeader label="Presentes" field="presentes_count" sortBy={sortBy} sortOrder={sortOrder} buildHref={buildHref} />
        <SortHeader label="Receita" field="revenue" sortBy={sortBy} sortOrder={sortOrder} buildHref={buildHref} />
        <AdminTableHeaderCell>Status</AdminTableHeaderCell>
        <SortHeader label="Último login" field="updated_at" sortBy={sortBy} sortOrder={sortOrder} buildHref={buildHref} />
        <SortHeader label="Cadastro" field="created_at" sortBy={sortBy} sortOrder={sortOrder} buildHref={buildHref} />
        <AdminTableHeaderCell align="right" />
      </AdminTableHead>
      <AdminTableBody>
        {users.map((u) => (
          <AdminTableRow key={u.id} className="hover:bg-[rgba(212,115,126,0.04)] transition-colors">
            <AdminTableCell>
              <div className="flex items-center gap-2.5">
                <Avatar name={u.full_name} email={u.email} />
                <div>
                  <p className="text-[var(--color-text)] text-sm font-medium">{u.full_name || '—'}</p>
                  <div className="flex items-center gap-1 text-[var(--color-text-muted)] text-xs">
                    <Mail size={11} />
                    <span className="truncate max-w-[180px]">{u.email}</span>
                  </div>
                </div>
              </div>
            </AdminTableCell>
            <AdminTableCell>
              {u.telefone ? (
                <div className="flex items-center gap-1 text-[var(--color-text-variant)] text-xs">
                  <Phone size={11} />
                  <span>{u.telefone}</span>
                </div>
              ) : (
                <span className="text-[var(--color-text-muted)] text-xs">—</span>
              )}
            </AdminTableCell>
            <AdminTableCell>
              <RoleBadge role={u.role} />
            </AdminTableCell>
            <AdminTableCell>
              <Link
                href={`/admin/projetos?q=${u.id}`}
                className="text-[var(--color-text-variant)] text-sm hover:text-[var(--ori-rose-primary)] transition-colors"
              >
                {u.presentes_count} <span className="text-[var(--color-text-muted)] text-xs">({u.presentes_paid_count} ativos)</span>
              </Link>
            </AdminTableCell>
            <AdminTableCell>
              {u.revenue > 0 ? (
                <span className="text-[#2A8B7A] text-sm font-medium">
                  R$ {u.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              ) : (
                <span className="text-[var(--color-text-muted)] text-xs">R$ 0,00</span>
              )}
            </AdminTableCell>
            <AdminTableCell>
              <StatusBadge updatedAt={u.updated_at} />
            </AdminTableCell>
            <AdminTableCell>
              <LastLogin updatedAt={u.updated_at} />
            </AdminTableCell>
            <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
              {new Date(u.created_at).toLocaleDateString('pt-BR')}
            </AdminTableCell>
            <AdminTableCell align="right">
              <div className="flex items-center gap-1">
                <AdminButton href={`/admin/usuarios/${u.id}`} variant="ghost" size="sm">
                  <ArrowRight size={14} />
                </AdminButton>
                <ActionsDropdown userId={u.id} />
              </div>
            </AdminTableCell>
          </AdminTableRow>
        ))}
      </AdminTableBody>
    </AdminTable>
  )
}
