import { supabaseAdmin } from '@/lib/supabase/admin'
import UserStatsCards from '@/components/admin/UserStatsCards'
import UserTable from '@/components/admin/UserTable'
import { AdminButton } from '@/components/admin/ui/AdminButton'
import { AdminSearch } from '@/components/admin/AdminSearch'
import { AdminPageTransition } from '@/components/admin/ui/AdminPageTransition'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ q?: string; role?: string; page?: string; limit?: string }>
}

export default async function AdminUsuarios({ searchParams }: SearchProps) {
  const {
    q = '',
    role = '',
    page: pageStr = '1',
    limit: limitStr = '25',
  } = await searchParams

  const page = Math.max(1, Number(pageStr))
  const limit = Math.min(100, Math.max(1, Number(limitStr)))
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  // ── Query base ───────────────────────────────────────────────
  let query = db
    .from('profiles')
    .select('id, email, full_name, telefone, role, metadata, nasc_dia_mes, created_at, updated_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (role) query = query.eq('role', role as 'user' | 'admin')

  const safeQ = q.replace(/[(),%*\\]/g, '').trim().slice(0, 100)
  if (safeQ) {
    query = query.or(`email.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%,telefone.ilike.%${safeQ}%`)
  }

  const { data: profiles, count, error } = await query

  if (error) {
    console.error('Erro ao buscar usuários:', error)
  }

  // ── Enriquecer com dados agregados ───────────────────────────
  const userIds = (profiles ?? []).map((p) => p.id)

  const presentesRes = userIds.length > 0
    ? await db.from('presentes').select('id, usuario_id, status_ativo').in('usuario_id', userIds)
    : { data: [] }

  const presenteIds = (presentesRes.data ?? []).map((p) => p.id)
  const pagamentosRes = presenteIds.length > 0
    ? await db.from('pagamentos_presentes').select('id, presente_id, valor, status').in('presente_id', presenteIds)
    : { data: [] }

  const presentesCountMap = new Map<string, number>()
  const presentesPaidCountMap = new Map<string, number>()
  const presenteIdToUserMap = new Map<string, string>()

  for (const p of presentesRes.data ?? []) {
    if (p.usuario_id) {
      presentesCountMap.set(p.usuario_id, (presentesCountMap.get(p.usuario_id) ?? 0) + 1)
      presenteIdToUserMap.set(p.id, p.usuario_id)
      if (p.status_ativo) {
        presentesPaidCountMap.set(p.usuario_id, (presentesPaidCountMap.get(p.usuario_id) ?? 0) + 1)
      }
    }
  }

  const revenueMap = new Map<string, number>()
  for (const p of pagamentosRes.data ?? []) {
    const userId = presenteIdToUserMap.get(p.presente_id)
    if (userId && p.status === 'aprovado') {
      revenueMap.set(userId, (revenueMap.get(userId) ?? 0) + (Number(p.valor) || 0))
    }
  }

  const enrichedUsers = (profiles ?? []).map((u) => ({
    ...u,
    presentes_count: presentesCountMap.get(u.id) ?? 0,
    presentes_paid_count: presentesPaidCountMap.get(u.id) ?? 0,
    revenue: revenueMap.get(u.id) ?? 0,
  }))

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <AdminPageTransition>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Usuários</h1>
            <p className="text-[var(--color-text-muted)] text-sm">{total} cadastros</p>
          </div>
        </div>

        {/* Cards de resumo */}
        <UserStatsCards users={enrichedUsers} />

        {/* Filtros + busca */}
        <form className="flex flex-wrap items-center gap-2 mb-6">
          <div className="flex-1 min-w-[200px]">
            <AdminSearch paramName="q" placeholder="Buscar por nome, email ou telefone..." />
          </div>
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
            name="limit"
            defaultValue={String(limit)}
            className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
          >
            <option value="10">10/página</option>
            <option value="25">25/página</option>
            <option value="50">50/página</option>
          </select>
          <AdminButton type="submit" variant="secondary" size="sm">Filtrar</AdminButton>
          <div className="flex-1" />
          <AdminButton href="/api/admin/users/export" variant="ghost" size="sm">
            Exportar CSV
          </AdminButton>
        </form>

        {/* Tabela */}
        <UserTable users={enrichedUsers} />

        {/* Paginação */}
        {totalPages > 1 && (
          <div className="flex gap-2 mt-4 justify-end">
            {page > 1 && (
              <AdminButton
                href={`?q=${q}&role=${role}&limit=${limit}&page=${page - 1}`}
                variant="secondary"
                size="sm"
              >
                ← Anterior
              </AdminButton>
            )}
            <span className="px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
              {page} / {totalPages}
            </span>
            {page < totalPages && (
              <AdminButton
                href={`?q=${q}&role=${role}&limit=${limit}&page=${page + 1}`}
                variant="secondary"
                size="sm"
              >
                Próxima →
              </AdminButton>
            )}
          </div>
        )}
      </div>
    </AdminPageTransition>
  )
}
