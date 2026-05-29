import { supabaseAdmin } from '@/lib/supabase/admin'
import UserStatsCards from '@/components/admin/UserStatsCards'
import UserTable from '@/components/admin/UserTable'
import UserFilters from '@/components/admin/UserFilters'
import { AdminButton } from '@/components/admin/ui/AdminButton'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{
    q?: string
    role?: string
    status?: string
    hasGift?: string
    plan?: string
    dateFrom?: string
    dateTo?: string
    page?: string
    limit?: string
    sortBy?: string
    sortOrder?: string
  }>
}

export default async function AdminUsuarios({ searchParams }: SearchProps) {
  try {
  console.log('[AdminUsuarios] Iniciando render')
  const {
    q = '',
    role = '',
    status = '',
    hasGift = '',
    plan = '',
    dateFrom = '',
    dateTo = '',
    page: pageStr = '1',
    limit: limitStr = '25',
    sortBy = 'created_at',
    sortOrder = 'desc',
  } = await searchParams

  const page = Math.max(1, Number(pageStr))
  const limit = Math.min(100, Math.max(1, Number(limitStr)))
  const offset = (page - 1) * limit

  let db
  try {
    db = supabaseAdmin()
    console.log('[AdminUsuarios] DB inicializado')
  } catch (e) {
    console.error('[AdminUsuarios] Falha ao inicializar DB:', e)
    throw new Error('Falha na conexão com o banco de dados')
  }

  // ── Estatísticas globais via SQL agregado (não carrega todos os rows) ──
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayIso = today.toISOString()
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const sevenDaysAgoIso = sevenDaysAgo.toISOString()

  const [
    totalUsersRes,
    newTodayRes,
    active7dRes,
    revenueRes,
  ] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', todayIso),
    db.from('profiles').select('*', { count: 'exact', head: true }).gte('updated_at', sevenDaysAgoIso),
    db
      .from('pagamentos_presentes')
      .select('valor')
      .eq('status', 'aprovado')
      .not('valor', 'is', null),
  ])

  const totalUsers = totalUsersRes.count ?? 0
  const newToday = newTodayRes.count ?? 0
  const active7d = active7dRes.count ?? 0
  const totalRevenue = (revenueRes.data ?? []).reduce((s, p) => s + (Number(p.valor) || 0), 0)

  // Usuários pagantes: distinct usuario_id via presentes → pagamentos
  const { data: payingRows } = await db
    .from('pagamentos_presentes')
    .select('presente_id')
    .eq('status', 'aprovado')
    .not('valor', 'is', null)

  const payingPresenteIds = [...new Set((payingRows ?? []).map((r) => r.presente_id))]
  let payingUsers = 0
  if (payingPresenteIds.length > 0) {
    const { count: pCount } = await db
      .from('presentes')
      .select('usuario_id', { count: 'exact', head: true })
      .in('id', payingPresenteIds)
    payingUsers = pCount ?? 0
  }

  const globalStats = {
    totalUsers,
    newToday,
    active7d,
    payingUsers,
    totalRevenue,
  }
  console.log('[AdminUsuarios] Stats calculados:', globalStats)

  // ── Query base ───────────────────────────────────────────────
  const dbSortBy = sortBy === 'revenue' ? 'created_at' : sortBy as 'created_at' | 'updated_at' | 'email' | 'full_name'

  let query = db
    .from('profiles')
    .select('id, email, full_name, telefone, role, metadata, nasc_dia_mes, created_at, updated_at', { count: 'exact' })
    .order(dbSortBy, { ascending: sortOrder === 'asc' })
    .range(offset, offset + limit - 1)

  if (role) query = query.eq('role', role as 'user' | 'admin')
  if (dateFrom) query = query.gte('created_at', dateFrom)
  if (dateTo) query = query.lte('created_at', dateTo)

  const safeQ = q.replace(/[(),%*\\]/g, '').trim().slice(0, 100)
  if (safeQ) {
    query = query.or(`email.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%,telefone.ilike.%${safeQ}%`)
  }

  const { data: profiles, count, error } = await query

  if (error) {
    console.error('[AdminUsuarios] Erro ao buscar usuários:', error)
    throw new Error(`Erro na query de usuários: ${error.message}`)
  }
  console.log('[AdminUsuarios] Profiles carregados:', profiles?.length ?? 0)

  // ── Enriquecer com dados agregados ───────────────────────────
  const userIds = (profiles ?? []).map((p) => p.id)

  const presentesRes = userIds.length > 0
    ? await db.from('presentes').select('id, usuario_id, status_ativo, config_universo').in('usuario_id', userIds)
    : { data: [] }

  const presenteIds = (presentesRes.data ?? []).map((p) => p.id)
  const pagamentosRes = presenteIds.length > 0
    ? await db.from('pagamentos_presentes').select('id, presente_id, valor, status').in('presente_id', presenteIds)
    : { data: [] }

  const presentesCountMap = new Map<string, number>()
  const presentesPaidCountMap = new Map<string, number>()
  const presenteIdToUserMap = new Map<string, string>()
  const userPlanMap = new Map<string, string>()

  for (const p of presentesRes.data ?? []) {
    if (p.usuario_id) {
      presentesCountMap.set(p.usuario_id, (presentesCountMap.get(p.usuario_id) ?? 0) + 1)
      presenteIdToUserMap.set(p.id, p.usuario_id)
      if (p.status_ativo) {
        presentesPaidCountMap.set(p.usuario_id, (presentesPaidCountMap.get(p.usuario_id) ?? 0) + 1)
      }
      const config = p.config_universo as Record<string, unknown> | null
      const plano = config?.plano as string | undefined
      if (plano && !userPlanMap.has(p.usuario_id)) {
        userPlanMap.set(p.usuario_id, plano)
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

  console.log('[AdminUsuarios] Iniciando enriquecimento...')
  let enrichedUsers = (profiles ?? []).map((u) => {
    const metadata = (u.metadata as Record<string, unknown> | null) ?? {}
    return {
      ...u,
      presentes_count: presentesCountMap.get(u.id) ?? 0,
      presentes_paid_count: presentesPaidCountMap.get(u.id) ?? 0,
      revenue: revenueMap.get(u.id) ?? 0,
      plan: userPlanMap.get(u.id) ?? 'none',
      is_banned: !!metadata.is_banned,
    }
  })

  // Filtros pós-query
  if (status === 'active') {
    enrichedUsers = enrichedUsers.filter((u) => u.updated_at && (Date.now() - new Date(u.updated_at).getTime()) / (1000 * 60 * 60 * 24) <= 30)
  } else if (status === 'inactive') {
    enrichedUsers = enrichedUsers.filter((u) => !u.updated_at || (Date.now() - new Date(u.updated_at).getTime()) / (1000 * 60 * 60 * 24) > 30)
  }

  if (hasGift === 'yes') {
    enrichedUsers = enrichedUsers.filter((u) => u.presentes_count > 0)
  } else if (hasGift === 'no') {
    enrichedUsers = enrichedUsers.filter((u) => u.presentes_count === 0)
  }

  if (plan && plan !== 'none') {
    enrichedUsers = enrichedUsers.filter((u) => u.plan === plan)
  }

  // Reordenar por revenue em memória quando necessário
  if (sortBy === 'revenue') {
    enrichedUsers.sort((a, b) =>
      sortOrder === 'asc' ? a.revenue - b.revenue : b.revenue - a.revenue
    )
  }

  const realTotal = enrichedUsers.length
  const total = (status || hasGift || plan) ? realTotal : (count ?? 0)
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(page, totalPages)

  const buildHref = (newPage: number, overrides: Record<string, string> = {}) => {
    const params = new URLSearchParams({
      q, role, status, hasGift, plan, dateFrom, dateTo,
      limit: String(limit),
      page: String(newPage),
      sortBy, sortOrder,
      ...overrides,
    })
    return `?${params.toString()}`
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Usuários</h1>
          <p className="text-[var(--color-text-muted)] text-sm">{total} cadastros</p>
        </div>
      </div>

      <UserStatsCards stats={globalStats} />

      <UserFilters
        q={q}
        role={role}
        status={status}
        hasGift={hasGift}
        plan={plan}
        dateFrom={dateFrom}
        dateTo={dateTo}
        limit={String(limit)}
        sortBy={sortBy}
        sortOrder={sortOrder}
      />

      <UserTable
        users={enrichedUsers}
        sortBy={sortBy}
        sortOrder={sortOrder as 'asc' | 'desc'}
        buildHref={buildHref}
      />

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {safePage > 1 && (
            <AdminButton
              href={buildHref(safePage - 1)}
              variant="secondary"
              size="sm"
            >
              ← Anterior
            </AdminButton>
          )}
          <span className="px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
            {safePage} / {totalPages}
          </span>
          {safePage < totalPages && (
            <AdminButton
              href={buildHref(safePage + 1)}
              variant="secondary"
              size="sm"
            >
              Próxima →
            </AdminButton>
          )}
        </div>
      )}
    </div>
  )
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    const stack = err instanceof Error ? err.stack : ''
    console.error('[AdminUsuarios] CRITICAL ERROR:', msg)
    console.error('[AdminUsuarios] STACK:', stack)
    return (
      <div className="p-8">
        <h1 className="text-xl font-bold text-[var(--color-text)] mb-2">Erro ao carregar usuários</h1>
        <p className="text-[var(--color-text-muted)] text-sm mb-4">{msg}</p>
        <AdminButton href="/admin/usuarios" variant="secondary">Tentar novamente</AdminButton>
      </div>
    )
  }
}
