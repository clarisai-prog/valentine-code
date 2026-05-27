import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ status?: string; page?: string }>
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500/20 text-green-300',
  trialing: 'bg-blue-500/20 text-blue-300',
  past_due: 'bg-orange-500/20 text-orange-300',
  canceled: 'bg-red-500/20 text-red-300',
  incomplete: 'bg-yellow-500/20 text-yellow-300',
  paused: 'bg-gray-500/20 text-gray-300',
}

export default async function AdminPagamentos({ searchParams }: SearchProps) {
  const { status = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  let query = db
    .from('subscriptions')
    .select('id, user_id, plan_id, status, pagbank_order_id, current_period_end, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (status) query = query.eq('status', status as 'active' | 'canceled' | 'paused')

  const { data: subs, count } = await query

  const userIds = [...new Set((subs ?? []).map((s) => s.user_id))]
  const planIds = [...new Set((subs ?? []).map((s) => s.plan_id))]

  const [usersRes, plansRes] = await Promise.all([
    userIds.length > 0
      ? db.from('profiles').select('id, email').in('id', userIds)
      : Promise.resolve({ data: [] }),
    planIds.length > 0
      ? db.from('plans').select('id, name, price_brl, interval').in('id', planIds)
      : Promise.resolve({ data: [] }),
  ])

  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u.email]))
  const planMap = new Map((plansRes.data ?? []).map((p) => [p.id, p]))

  // MRR corrigido: anual ÷ 12
  const { data: activeSubs } = await db.from('subscriptions').select('plan_id').eq('status', 'active')
  const { data: allPlans } = await db.from('plans').select('id, price_brl, interval')
  const mrr = (allPlans ?? []).reduce((acc, p) => {
    const count = (activeSubs ?? []).filter((s) => s.plan_id === p.id).length
    const monthly = p.interval === 'year' ? (p.price_brl ?? 0) / 12 : (p.price_brl ?? 0)
    return acc + count * monthly
  }, 0)

  // Resumo one-time
  const { data: allPagamentos } = await db.from('pagamentos_presentes').select('valor, status')
  const totalOneTime = (allPagamentos ?? [])
    .filter((p) => p.status === 'aprovado')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Pagamentos</h1>
          <p className="text-white/30 text-sm">{total} assinaturas</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-right">
            <p className="text-white/30 text-xs uppercase tracking-wider">MRR estimado</p>
            <p className="text-2xl font-bold text-white">
              R$ {mrr.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-right">
            <p className="text-white/30 text-xs uppercase tracking-wider">Receita one-time</p>
            <p className="text-2xl font-bold text-white">
              R$ {totalOneTime.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-lg p-1">
          <span className="px-3 py-1.5 rounded-md text-sm bg-white/10 text-white">Assinaturas</span>
          <Link href="/admin/pagamentos/one-time" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            One-time
          </Link>
          <Link href="/admin/pagamentos/webhooks" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            Webhooks
          </Link>
        </div>
        <a
          href="/api/admin/pagamentos/export"
          className="bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-sm text-white hover:bg-white/15 transition-colors"
        >
          Exportar CSV
        </a>
      </div>

      <form className="flex gap-3 mb-6">
        <select
          name="status"
          defaultValue={status}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
        >
          <option value="">Todos os status</option>
          <option value="active">Ativo</option>
          <option value="trialing">Trial</option>
          <option value="past_due">Em atraso</option>
          <option value="canceled">Cancelado</option>
          <option value="paused">Pausado</option>
        </select>
        <button
          type="submit"
          className="bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-sm text-white hover:bg-white/15 transition-colors"
        >
          Filtrar
        </button>
      </form>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">Usuário</th>
              <th className="text-left px-4 py-3">Plano</th>
              <th className="text-left px-4 py-3">Valor</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Expira em</th>
              <th className="text-left px-4 py-3">Criada em</th>
            </tr>
          </thead>
          <tbody>
            {(subs ?? []).map((s) => {
              const plan = planMap.get(s.plan_id)
              return (
                <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-white/70 text-xs">{userMap.get(s.user_id) ?? '—'}</td>
                  <td className="px-4 py-3 text-white">{plan?.name ?? s.plan_id}</td>
                  <td className="px-4 py-3 text-white/60">
                    {plan?.price_brl != null
                      ? `R$ ${Number(plan.price_brl).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[s.status] ?? 'bg-white/10 text-white/40'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {s.current_period_end ? new Date(s.current_period_end).toLocaleDateString('pt-BR') : '—'}
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {new Date(s.created_at).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(subs ?? []).length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhuma assinatura encontrada.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <a href={`?status=${status}&page=${page - 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              ← Anterior
            </a>
          )}
          <span className="px-3 py-1.5 text-xs text-white/30">{page} / {totalPages}</span>
          {page < totalPages && (
            <a href={`?status=${status}&page=${page + 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              Próxima →
            </a>
          )}
        </div>
      )}
    </div>
  )
}
