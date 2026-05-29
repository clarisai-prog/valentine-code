'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
} from './ui/AdminTable'
import { AdminBadge } from './ui/AdminBadge'
import { AdminButton } from './ui/AdminButton'
import AdminConfirmModal from './AdminConfirmModal'
import UserMobileCards from './UserMobileCards'
import UserEmptyState from './UserEmptyState'
import UserEditModal from './UserEditModal'
import UserEmailModal from './UserEmailModal'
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
  Pencil,
  KeyRound,
  Send,
  UserCog,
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
  type: 'block' | 'unblock' | 'delete' | 'reset' | 'impersonate'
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
  user,
  onConfirm,
  onEdit,
  onEmail,
}: {
  user: User
  onConfirm: (action: ConfirmAction) => void
  onEdit: (user: User) => void
  onEmail: (user: User) => void
}) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  // Estimativa da altura do menu (10 itens + 2 divisores) para decidir abrir p/ cima
  const MENU_HEIGHT = 392

  const place = useCallback(() => {
    const el = btnRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const openUp = r.bottom + MENU_HEIGHT > window.innerHeight && r.top > MENU_HEIGHT
    setPos({
      top: openUp ? Math.max(8, r.top - MENU_HEIGHT) : r.bottom + 4,
      right: window.innerWidth - r.right,
    })
  }, [])

  const toggle = () => {
    if (!open) place()
    setOpen((o) => !o)
  }

  // Reposiciona/fecha em scroll e resize; fecha no Escape. O menu vai num portal
  // para escapar do overflow da tabela (overflow-x-auto recorta também o eixo Y).
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    const onScrollOrResize = () => setOpen(false)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScrollOrResize, true)
    window.addEventListener('resize', onScrollOrResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScrollOrResize, true)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [open])

  const itemClass =
    'w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors'

  const confirm = (type: ConfirmAction['type']) => {
    setOpen(false)
    onConfirm({ type, userId: user.id, email: user.email })
  }

  return (
    <>
      <button
        ref={btnRef}
        onClick={toggle}
        className="p-1.5 rounded-md hover:bg-[var(--glass-bg-low)] text-[var(--color-text-muted)] transition-colors"
        aria-label="Ações"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <ChevronDown size={16} />
      </button>
      {open && pos && createPortal(
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="fixed z-50 w-56 max-h-[calc(100vh-16px)] overflow-y-auto bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg shadow-lg py-1"
            style={{ top: pos.top, right: pos.right }}
          >
            <Link href={`/admin/usuarios/${user.id}`} className={itemClass} onClick={() => setOpen(false)}>
              <Eye size={14} /> Ver perfil
            </Link>
            <button type="button" onClick={() => { setOpen(false); onEdit(user) }} className={itemClass}>
              <Pencil size={14} /> Editar
            </button>
            <Link href={`/admin/projetos?q=${user.id}`} className={itemClass} onClick={() => setOpen(false)}>
              <Gift size={14} /> Ver presentes
            </Link>
            <Link href={`/admin/pagamentos?q=${user.id}`} className={itemClass} onClick={() => setOpen(false)}>
              <CreditCard size={14} /> Ver pagamentos
            </Link>
            <hr className="my-1 border-[var(--ori-border)]" />
            <button type="button" onClick={() => { setOpen(false); onEmail(user) }} className={itemClass}>
              <Send size={14} /> Enviar e-mail
            </button>
            <button type="button" onClick={() => confirm('reset')} className={itemClass}>
              <KeyRound size={14} /> Resetar senha
            </button>
            <button type="button" onClick={() => confirm('impersonate')} className={itemClass}>
              <UserCog size={14} /> Impersonar
            </button>
            <hr className="my-1 border-[var(--ori-border)]" />
            <button
              type="button"
              onClick={() => confirm(user.is_banned ? 'unblock' : 'block')}
              className={itemClass}
            >
              {user.is_banned ? <Unlock size={14} /> : <Lock size={14} />}
              {user.is_banned ? 'Desbloquear' : 'Bloquear'}
            </button>
            <button
              type="button"
              onClick={() => confirm('delete')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#C94A4A] hover:bg-[rgba(201,74,74,0.08)] transition-colors"
            >
              <Trash2 size={14} /> Deletar
            </button>
          </div>
        </>,
        document.body
      )}
    </>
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
  const [editUser, setEditUser] = useState<User | null>(null)
  const [emailUser, setEmailUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async () => {
    if (!confirm) return
    setLoading(true)
    setError(null)

    try {
      const id = confirm.userId
      const routes: Record<ConfirmAction['type'], { url: string; method: string }> = {
        block: { url: `/api/admin/users/${id}/block`, method: 'POST' },
        unblock: { url: `/api/admin/users/${id}/unblock`, method: 'POST' },
        delete: { url: `/api/admin/users/${id}`, method: 'DELETE' },
        reset: { url: `/api/admin/users/${id}/reset-password`, method: 'POST' },
        impersonate: { url: `/api/admin/users/${id}/impersonate`, method: 'POST' },
      }
      const { url, method } = routes[confirm.type]
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro')

      // Impersonate (Opção A): redireciona com o token gerado. A troca de sessão
      // REAL (navegar como o usuário) é follow-up — ver nota em impersonate/route.ts.
      if (confirm.type === 'impersonate' && json.token) {
        window.location.href = `/dashboard?impersonate_token=${json.token}`
        return
      }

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
        reset: {
          title: 'Resetar senha',
          description: `Será enviado um e-mail de redefinição de senha para ${confirm.email}.`,
          confirmLabel: 'Enviar e-mail',
          variant: 'info' as const,
        },
        impersonate: {
          title: 'Impersonar usuário',
          description: `Você gerará um acesso temporário como ${confirm.email}. A ação fica registrada no audit trail.`,
          confirmLabel: 'Entrar como usuário',
          variant: 'warning' as const,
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
                    user={u}
                    onConfirm={setConfirm}
                    onEdit={setEditUser}
                    onEmail={setEmailUser}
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

      <UserEditModal
        user={editUser}
        onClose={() => setEditUser(null)}
        onSaved={() => router.refresh()}
      />
      <UserEmailModal
        target={emailUser}
        onClose={() => setEmailUser(null)}
        onSent={() => {}}
      />
    </>
  )
}
