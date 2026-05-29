'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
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
import AdminConfirmModal from './AdminConfirmModal'
import UserMobileCards from './UserMobileCards'
import UserEmptyState from './UserEmptyState'
import UserAvatar from './ui/UserAvatar'
import {
  Mail,
  Phone,
  Gift,
  CreditCard,
  ChevronDown,
  Eye,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  Trash2,
  BadgeCheck,
} from 'lucide-react'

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
  is_banned?: boolean
  email_confirmed: boolean
  last_sign_in_at: string | null
}

interface Props {
  users: User[]
  sortBy: string
  sortOrder: 'asc' | 'desc'
  query: {
    q: string
    role: string
    status: string
    hasGift: string
    plan: string
    dateFrom: string
    dateTo: string
    limit: string
  }
}

interface ConfirmAction {
  type: 'block' | 'unblock' | 'delete'
  userId: string
  email: string
}


function RoleBadge({ role }: { role: string }) {
  const variants: Record<string, 'admin' | 'user' | 'primary' | 'secondary'> = {
    admin: 'admin',
    user: 'user',
  }
  return <AdminBadge variant={variants[role] ?? 'secondary'}>{role}</AdminBadge>
}

function StatusBadge({
  lastSignInAt,
  isBanned,
  emailConfirmed,
}: {
  lastSignInAt: string | null
  isBanned?: boolean
  emailConfirmed?: boolean
}) {
  if (isBanned) return <AdminBadge variant="failed">Bloqueado</AdminBadge>
  if (emailConfirmed === false) return <AdminBadge variant="warning">Email pendente</AdminBadge>
  if (!lastSignInAt) return <AdminBadge variant="inactive">Inativo</AdminBadge>
  const daysSinceLogin = (Date.now() - new Date(lastSignInAt).getTime()) / (1000 * 60 * 60 * 24)
  if (daysSinceLogin <= 30) return <AdminBadge variant="active">Ativo</AdminBadge>
  return <AdminBadge variant="inactive">Inativo</AdminBadge>
}

function LastLogin({ lastSignInAt }: { lastSignInAt: string | null }) {
  if (!lastSignInAt) return <span className="text-[var(--color-text-muted)] text-xs">nunca</span>
  const date = new Date(lastSignInAt)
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

function ActionsDropdown({
  userId,
  email,
  isBanned,
  onAction,
}: {
  userId: string
  email: string
  isBanned?: boolean
  onAction: (action: ConfirmAction | null) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) {
      document.addEventListener('keydown', handleKey)
      return () => document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const handle = (type: ConfirmAction['type']) => {
    setOpen(false)
    onAction({ type, userId, email })
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 rounded-md hover:bg-[var(--glass-bg-low)] text-[var(--color-text-muted)] transition-colors"
        aria-label="Ações"
      >
        <ChevronDown size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-52 bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg shadow-lg z-20 py-1">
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
            <hr className="my-1 border-[var(--ori-border)]" />
            <button
              onClick={() => handle(isBanned ? 'unblock' : 'block')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors"
            >
              {isBanned ? <Unlock size={14} /> : <Lock size={14} />}
              {isBanned ? 'Desbloquear' : 'Bloquear'}
            </button>
            <button
              onClick={() => handle('delete')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#C94A4A] hover:bg-[rgba(201,74,74,0.08)] transition-colors"
            >
              <Trash2 size={14} /> Deletar
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function SortHeader({
  label,
  field,
  sortBy,
  sortOrder,
  buildHref,
}: {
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
        {isActive && (sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </Link>
    </AdminTableHeaderCell>
  )
}

export default function UserTable({ users, sortBy, sortOrder, query }: Props) {
  const router = useRouter()

  // href construído no client — props da fronteira server→client devem ser serializáveis
  const buildHref = useCallback(
    (page: number, overrides: Record<string, string> = {}) => {
      const params = new URLSearchParams({
        ...query,
        page: String(page),
        sortBy,
        sortOrder,
        ...overrides,
      })
      return `?${params.toString()}`
    },
    [query, sortBy, sortOrder],
  )
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async () => {
    if (!confirm) return
    setLoading(true)
    setError(null)

    try {
      const url = confirm.type === 'delete'
        ? `/api/admin/users/${confirm.userId}`
        : `/api/admin/users/${confirm.userId}/${confirm.type}`
      const method = confirm.type === 'delete' ? 'DELETE' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro')

      setConfirm(null)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }, [confirm, router])

  const confirmConfig = confirm
    ? {
        block: {
          title: 'Bloquear usuário',
          description: `O usuário ${confirm.email} será bloqueado e não poderá acessar a plataforma.`,
          confirmLabel: 'Bloquear',
          variant: 'warning' as const,
        },
        unblock: {
          title: 'Desbloquear usuário',
          description: `O usuário ${confirm.email} será desbloqueado e poderá acessar novamente.`,
          confirmLabel: 'Desbloquear',
          variant: 'info' as const,
        },
        delete: {
          title: 'Deletar usuário',
          description: `ATENÇÃO: O usuário ${confirm.email} será permanentemente removido, junto com seus presentes e pagamentos.`,
          confirmLabel: 'Deletar permanentemente',
          variant: 'danger' as const,
        },
      }[confirm.type]
    : null

  if (users.length === 0) {
    return <UserEmptyState hasFilters={true} />
  }

  return (
    <>
      <UserMobileCards users={users} />
      <AdminTable className="hidden md:block">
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
                  <UserAvatar name={u.full_name} email={u.email} />
                  <div>
                    <p className="text-[var(--color-text)] text-sm font-medium">{u.full_name || '—'}</p>
                    <div className="flex items-center gap-1 text-[var(--color-text-muted)] text-xs">
                      <Mail size={11} />
                      <span className="truncate max-w-[180px]">{u.email}</span>
                      {u.email_confirmed && (
                        <BadgeCheck
                          size={12}
                          className="text-[#2A8B7A] shrink-0"
                          aria-label="Email verificado"
                        />
                      )}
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
                  title={`${u.presentes_count} criados / ${u.presentes_paid_count} pagos / ${u.presentes_count - u.presentes_paid_count} rascunhos`}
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
                <StatusBadge
                  lastSignInAt={u.last_sign_in_at}
                  isBanned={u.is_banned}
                  emailConfirmed={u.email_confirmed}
                />
              </AdminTableCell>
              <AdminTableCell>
                <LastLogin lastSignInAt={u.last_sign_in_at} />
              </AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                {new Date(u.created_at).toLocaleDateString('pt-BR')}
              </AdminTableCell>
              <AdminTableCell align="right">
                <div className="flex items-center gap-1">
                  <AdminButton href={`/admin/usuarios/${u.id}`} variant="ghost" size="sm">
                    <ArrowRight size={14} />
                  </AdminButton>
                  <ActionsDropdown
                    userId={u.id}
                    email={u.email}
                    isBanned={u.is_banned}
                    onAction={setConfirm}
                  />
                </div>
              </AdminTableCell>
            </AdminTableRow>
          ))}
        </AdminTableBody>
      </AdminTable>

      {confirmConfig && confirm && (
        <AdminConfirmModal
          open={!!confirm}
          title={confirmConfig.title}
          description={confirmConfig.description}
          confirmLabel={confirmConfig.confirmLabel}
          variant={confirmConfig.variant}
          onConfirm={execute}
          onCancel={() => { setConfirm(null); setError(null) }}
          loading={loading}
          error={error}
        />
      )}
    </>
  )
}
