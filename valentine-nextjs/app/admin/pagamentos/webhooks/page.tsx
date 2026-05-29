import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from '@/components/admin/ui/AdminTable'
import { AdminButton } from '@/components/admin/ui/AdminButton'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ page?: string }>
}

export default async function AdminPagamentosWebhooks({ searchParams }: SearchProps) {
  const { page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  const { data: rawNotifications, count } = await db
    .from('processed_notifications')
    .select('id, notification_id, processed_at', { count: 'exact' })
    .order('processed_at', { ascending: false })
    .range(offset, offset + limit - 1)

  const notifications = ((rawNotifications ?? []) as unknown) as Array<{
    id: string
    notification_id: string
    processed_at: string
  }>

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Webhooks</h1>
          <p className="text-[var(--color-text-muted)] text-sm">{total} notificações processadas</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg p-1">
          <Link
            href="/admin/pagamentos"
            className="px-3 py-1.5 rounded-md text-sm text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-all"
          >
            Assinaturas
          </Link>
          <Link
            href="/admin/pagamentos/one-time"
            className="px-3 py-1.5 rounded-md text-sm text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-all"
          >
            One-time
          </Link>
          <span className="px-3 py-1.5 rounded-md text-sm bg-[var(--glass-bg-mid)] text-[var(--color-text)] font-medium">
            Webhooks
          </span>
        </div>
      </div>

      <AdminTable>
        <AdminTableHead>
          <AdminTableHeaderCell>ID interno</AdminTableHeaderCell>
          <AdminTableHeaderCell>Notification ID</AdminTableHeaderCell>
          <AdminTableHeaderCell>Processado em</AdminTableHeaderCell>
        </AdminTableHead>
        <AdminTableBody>
          {(notifications ?? []).map((n) => (
            <AdminTableRow key={n.id}>
              <AdminTableCell className="text-[var(--color-text-muted)] text-xs font-mono">{n.id}</AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-variant)] text-xs font-mono">{n.notification_id}</AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-variant)] text-xs">
                {new Date(n.processed_at).toLocaleString('pt-BR')}
              </AdminTableCell>
            </AdminTableRow>
          ))}
        </AdminTableBody>
      </AdminTable>

      {(notifications ?? []).length === 0 && (
        <AdminTableEmpty
          title="Nenhuma notificação processada"
          description="Os webhooks do Mercado Pago aparecerão aqui."
        />
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <AdminButton href={`?page=${page - 1}`} variant="secondary" size="sm">
              ← Anterior
            </AdminButton>
          )}
          <span className="px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <AdminButton href={`?page=${page + 1}`} variant="secondary" size="sm">
              Próxima →
            </AdminButton>
          )}
        </div>
      )}
    </div>
  )
}
