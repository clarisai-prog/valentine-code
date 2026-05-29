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
      <div className="h-4 w-40 bg-[var(--glass-bg-low)] rounded mb-3 animate-pulse" />
      <TableSkeleton rows={5} />
    </div>
  )
}

/* ─── Data fetch ───────────────────────────────────────────────────────── */

async function AdminDashboardData() {
  const db = supabaseAdmin()

  const [
    { count: totalUsers },
    { count: totalPresentes },
    { count: activePresentes },
    { count: inactivePresentes },
    { count: totalAcceptances },
    { data: latestPresentes },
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
  ])

  const kpis = [
    { label: 'Usuários', value: totalUsers ?? 0, icon: Users },
    { label: 'Presentes', value: totalPresentes ?? 0, sub: `${activePresentes ?? 0} ativos · ${inactivePresentes ?? 0} inativos`, icon: Gift },
    { label: 'Aberturas', value: '—', tooltip: 'Em desenvolvimento', icon: Eye },
    { label: 'Propostas aceitas', value: totalAcceptances ?? 0, icon: CheckCircle2 },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Dashboard</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-8">
        Visão geral da plataforma
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mb-10">
        {kpis.map((k) => (
          <AdminCard key={k.label} {...k} />
        ))}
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
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminDashboardData />
    </Suspense>
  )
}
