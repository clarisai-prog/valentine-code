import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'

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
    .from('processed_notifications' as any)
    .select('id, notification_id, processed_at', { count: 'exact' })
    .order('processed_at', { ascending: false })
    .range(offset, offset + limit - 1)

  const notifications = ((rawNotifications ?? []) as unknown) as Array<{ id: string; notification_id: string; processed_at: string }>

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Webhooks PagBank</h1>
          <p className="text-white/30 text-sm">{total} notificações processadas</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-lg p-1">
          <Link href="/admin/pagamentos" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            Assinaturas
          </Link>
          <Link href="/admin/pagamentos/one-time" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            One-time
          </Link>
          <span className="px-3 py-1.5 rounded-md text-sm bg-white/10 text-white">Webhooks</span>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">ID interno</th>
              <th className="text-left px-4 py-3">Notification ID</th>
              <th className="text-left px-4 py-3">Processado em</th>
            </tr>
          </thead>
          <tbody>
            {(notifications ?? []).map((n) => (
              <tr key={n.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 text-white/30 text-xs font-mono">{n.id}</td>
                <td className="px-4 py-3 text-white/70 text-xs font-mono">{n.notification_id}</td>
                <td className="px-4 py-3 text-white/60 text-xs">
                  {new Date(n.processed_at).toLocaleString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(notifications ?? []).length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhuma notificação processada ainda.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <a href={`?page=${page - 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              ← Anterior
            </a>
          )}
          <span className="px-3 py-1.5 text-xs text-white/30">{page} / {totalPages}</span>
          {page < totalPages && (
            <a href={`?page=${page + 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              Próxima →
            </a>
          )}
        </div>
      )}
    </div>
  )
}
