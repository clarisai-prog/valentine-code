'use client'

import { AdminButton } from './ui/AdminButton'

interface Props {
  q: string
  role: string
  status: string
  hasGift: string
  plan: string
  dateFrom: string
  dateTo: string
  limit: string
  sortBy?: string
  sortOrder?: string
}

export default function UserFilters({ q, role, status, hasGift, plan, dateFrom, dateTo, limit, sortBy, sortOrder }: Props) {
  return (
    <form className="flex flex-wrap items-center gap-2 mb-6">
      {sortBy && <input type="hidden" name="sortBy" value={sortBy} />}
      {sortOrder && <input type="hidden" name="sortOrder" value={sortOrder} />}
      <input
        type="text"
        name="q"
        defaultValue={q}
        placeholder="Buscar nome, email, telefone..."
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all min-w-[200px] flex-1"
      />
      <select
        name="role"
        defaultValue={role}
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
      >
        <option value="">Todos os roles</option>
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
      <select
        name="status"
        defaultValue={status}
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
      >
        <option value="">Todos os status</option>
        <option value="active">Ativo (30 dias)</option>
        <option value="inactive">Inativo</option>
        <option value="banned">Bloqueado</option>
        <option value="email_pending">Email pendente</option>
      </select>
      <select
        name="hasGift"
        defaultValue={hasGift}
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
      >
        <option value="">Todos os presentes</option>
        <option value="yes">Com presente</option>
        <option value="no">Sem presente</option>
        <option value="draft">Rascunho (não pago)</option>
      </select>
      <select
        name="plan"
        defaultValue={plan}
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
      >
        <option value="">Todos os planos</option>
        <option value="essencial">Essencial</option>
        <option value="universo">Universo</option>
        <option value="amor_eterno">Amor Eterno</option>
        <option value="none">Nenhum</option>
      </select>
      <input
        type="date"
        name="dateFrom"
        defaultValue={dateFrom}
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
      />
      <input
        type="date"
        name="dateTo"
        defaultValue={dateTo}
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
      />
      <select
        name="limit"
        defaultValue={limit}
        className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
      >
        <option value="10">10/página</option>
        <option value="25">25/página</option>
        <option value="50">50/página</option>
        <option value="100">100/página</option>
      </select>
      <AdminButton type="submit" variant="secondary" size="sm">Filtrar</AdminButton>
      <AdminButton href="/admin/usuarios" variant="ghost" size="sm">Limpar</AdminButton>
      <div className="flex-1" />
      <AdminButton href="/api/admin/users/export" variant="ghost" size="sm">Exportar CSV</AdminButton>
    </form>
  )
}
