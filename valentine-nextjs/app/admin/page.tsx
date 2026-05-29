import { Suspense } from 'react'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { AdminCard } from '@/components/admin/ui/AdminCard'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from '@/components/admin/ui/AdminTable'
import { AdminRevenueChart } from '@/components/admin/ui/AdminRevenueChart'
import { AdminPageTransition } from '@/components/admin/ui/AdminPageTransition'
import { CardSkeleton, TableSkeleton } from '@/components/admin/ui/AdminSkeleton'
import { Users, Gift, Eye, CheckCircle2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

/* ─── Loading UI ───────────────────────────────────────────────────────── */

function DashboardSkeleton() {
  return (
    <div>
      <div className="h-8 w-48 bg-[var(--glass-bg-mid)] rounded mb-1 animate-pulse" />
      <div className="h-4 w-32 bg-[var(--glass-bg-low)] rounded mb-8 animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mb-10">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <div className="h-48 bg-[var(--glass-bg-low)] rounded-xl mb-8 animate-pulse" />
      <div className="h-4 w-40 bg-[var(--glass-bg-low)] rounded mb-3 animate-pulse" />
      <TableSkeleton rows={5} />
    </div>
  )
}

/* ─── Helpers ──────────────────────────────────────────────────────────── */

function getLast7DaysISO() {
  const d = new Date()
  d.setDate(d.getDate() - 7)
  return d.toISOString()
}

function getPrev7DaysISO() {
  const d = new Date()
  d.setDate(d.getDate() - 14)
  return d.toISOString()
}

function calcTrend(current: number, previous: number): { direction: 'up' | 'down'; value: string } | undefined {
  if (previous === 0) return current > 0 ? { direction: 'up', value: 'Novo' } : undefined
  const pct = Math.round(((current - previous) / previous) * 100)
  if (pct === 0) return undefined
  return { direction: pct > 0 ? 'up' : 'down', value: `${Math.abs(pct)}%` }
}

function formatRevenueData(raw: { created_at: string; valor: number | string }[]) {
  const map = new Map<string, number>()
  for (const r of raw) {
    const d = new Date(r.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    map.set(d, (map.get(d) ?? 0) + (Number(r.valor) || 0))
  }
  // Fill last 30 days with 0 where missing
  const result = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    result.push({ date: key, value: map.get(key) ?? 0 })
  }
  return result
}

/* ─── Data fetch ───────────────────────────────────────────────────────── */

async function AdminDashboardData() {
  const db = supabaseAdmin()

  const sevenDaysAgo = getLast7DaysISO()
  const prevSevenDays = getPrev7DaysISO()
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const [
    { count: totalUsers },
    { count: totalPresentes },
    { count: activePresentes },
    { count: inactivePresentes },
    { count: totalAcceptances },
    { data: latestPresentes },
    // Tendências: últimos 7 dias vs 7 dias anteriores
    { count: usersLast7 },
    { count: usersPrev7 },
    { count: presentesLast7 },
    { count: presentesPrev7 },
    { count: acceptancesLast7 },
    { count: acceptancesPrev7 },
    // Receita últimos 30 dias
    { data: revenueRaw },
  ] = await Promise.all([
    db.from('profiles').select('*', { count: 'exact', head: true }),
    db.from('presentes').select('*', { count: 'exact', head: true }),
    db.from('presentes').select('*', { count: 'exact', head: true }).eq('status_ativo', true),
    db.from('presentes').select('*', { count: 'exact', head: true }).eq('status_ativo', false),
    db.from('propostas').select('*', { count: 'exact', head: true }).eq('resposta', 'sim'),
    db.from('presentes')
      .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
    // Tendências
    db.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', sevenDaysAgo),
    db.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', prevSevenDays).lt('created_at', sevenDaysAgo),
    db.from('presentes').select('*', { count: 'exact', head: true }).gte('created_at', sevenDaysAgo),
    db.from('presentes').select('*', { count: 'exact', head: true }).gte('created_at', prevSevenDays).lt('created_at', sevenDaysAgo),
    db.from('propostas').select('*', { count: 'exact', head: true }).eq('resposta', 'sim').gte('created_at', sevenDaysAgo),
    db.from('propostas').select('*', { count: 'exact', head: true }).eq('resposta', 'sim').gte('created_at', prevSevenDays).lt('created_at', sevenDaysAgo),
    // Receita
    db.from('pagamentos_presentes')
      .select('created_at, valor')
      .eq('status', 'aprovado')
      .gte('created_at', thirtyDaysAgo.toISOString()),
  ])

  const userTrend = calcTrend(usersLast7 ?? 0, usersPrev7 ?? 0)
  const presenteTrend = calcTrend(presentesLast7 ?? 0, presentesPrev7 ?? 0)
  const acceptanceTrend = calcTrend(acceptancesLast7 ?? 0, acceptancesPrev7 ?? 0)

  const kpis = [
    { label: 'Usuários', value: totalUsers ?? 0, icon: Users, trend: userTrend },
    { label: 'Presentes', value: totalPresentes ?? 0, sub: `${activePresentes ?? 0} ativos · ${inactivePresentes ?? 0} inativos`, icon: Gift, trend: presenteTrend },
    { label: 'Aberturas', value: '—', tooltip: 'Em desenvolvimento', icon: Eye },
    { label: 'Propostas aceitas', value: totalAcceptances ?? 0, icon: CheckCircle2, trend: acceptanceTrend },
  ]

  const revenueData = formatRevenueData(revenueRaw ?? [])

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Dashboard</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-8">
        Visão geral da plataforma
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        {kpis.map((k) => (
          <AdminCard key={k.label} {...k} />
        ))}
      </div>

      <div className="mb-8">
        <AdminRevenueChart data={revenueData} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-3">
          Últimos presentes criados
        </h2>
        <AdminTable>
          <AdminTableHead>
            <AdminTableHeaderCell>De → Para</AdminTableHeaderCell>
            <AdminTableHeaderCell>Universo</AdminTableHeaderCell>
            <AdminTableHeaderCell>Status</AdminTableHeaderCell>
            <AdminTableHeaderCell>Criado em</AdminTableHeaderCell>
            <AdminTableHeaderCell align="right" />
          </AdminTableHead>
          <AdminTableBody>
            {(latestPresentes ?? []).map((p) => {
              const config = (p.config_universo as Record<string, unknown> | null) ?? {}
              const universo = (config.principal as string) ?? 'romantico'
              return (
                <AdminTableRow key={p.id}>
                  <AdminTableCell className="text-[var(--color-text)] font-medium">
                    {p.nome_criador} → {p.nome_destinatario}
                  </AdminTableCell>
                  <AdminTableCell className="text-[var(--color-text-variant)] capitalize">
                    {universo}
                  </AdminTableCell>
                  <AdminTableCell>
                    <AdminBadge variant={p.status_ativo ? 'active' : 'inactive'}>
                      {p.status_ativo ? 'ativo' : 'inativo'}
                    </AdminBadge>
                  </AdminTableCell>
                  <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </AdminTableCell>
                  <AdminTableCell align="right" />
                </AdminTableRow>
              )
            })}
          </AdminTableBody>
        </AdminTable>
        {(latestPresentes ?? []).length === 0 && (
          <AdminTableEmpty
            title="Nenhum presente ainda"
            description="Os presentes criados aparecerão aqui."
          />
        )}
      </div>
    </div>
  )
}

/* ─── Page ─────────────────────────────────────────────────────────────── */

export default function AdminDashboardPage() {
  return (
    <AdminPageTransition>
      <Suspense fallback={<DashboardSkeleton />}>
        <AdminDashboardData />
      </Suspense>
    </AdminPageTransition>
  )
}
