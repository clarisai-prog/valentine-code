import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'
import AdminPagamentoActions from '@/components/admin/AdminPagamentoActions'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ status?: string; page?: string }>
}

export default async function AdminPagamentos({ searchParams }: SearchProps) {
  const { status = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  let query = db
    .from('pagamentos_presentes')
    .select('id, presente_id, tipo, transacao_id, valor, metodo, status, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (status) query = query.eq('status', status as 'pendente' | 'aprovado' | 'falhou')

  const { data: pagamentos, count } = await query

  const presenteIds = [...new Set((pagamentos ?? []).map((p) => p.presente_id))]
  const presentesRes = presenteIds.length > 0
    ? await db.from('presentes').select('id, nome_criador, nome_destinatario, usuario_id, status_ativo').in('id', presenteIds)
    : { data: [] }

  const usuarioIds = [...new Set((presentesRes.data ?? []).map((p) => p.usuario_id))]
  const usersRes = usuarioIds.length > 0
    ? await db.from('profiles').select('id, email').in('id', usuarioIds)
    : { data: [] }

  const presenteMap = new Map((presentesRes.data ?? []).map((p) => [p.id, p]))
  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u.email]))

  const totalOneTime = (pagamentos ?? [])
    .filter((p) => p.status === 'aprovado')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Pagamentos</h1>
          <p className="text-white/30 text-sm">{total} pagamentos one-time</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-right">
          <p className="text-white/30 text-xs uppercase tracking-wider">Receita total</p>
          <p className="text-2xl font-bold text-white">
            R$ {totalOneTime.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-lg p-1">
          <span className="px-3 py-1.5 rounded-md text-sm bg-white/10 text-white">One-time</span>
          <Link href="/admin/pagamentos/webhooks" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            Webhooks
          </Link>
          <Link href="/admin/pagamentos/solicitacoes" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            Solicitações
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
          <option value="pendente">Pendente</option>
          <option value="aprovado">Aprovado</option>
          <option value="falhou">Falhou</option>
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
              <th className="text-left px-4 py-3">Presente</th>
              <th className="text-left px-4 py-3">Valor</th>
              <th className="text-left px-4 py-3">Método</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Ações</th>
              <th className="text-left px-4 py-3">Criado em</th>
            </tr>
          </thead>
          <tbody>
            {(pagamentos ?? []).map((p) => {
              const presente = presenteMap.get(p.presente_id)
              return (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-white/70 text-xs">{userMap.get(presente?.usuario_id ?? '') ?? '—'}</td>
                  <td className="px-4 py-3 text-white">
                    {presente ? `${presente.nome_criador} → ${presente.nome_destinatario}` : p.presente_id}
                  </td>
                  <td className="px-4 py-3 text-white/60">
                    R$ {Number(p.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-white/60">{p.metodo ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      p.status === 'aprovado' ? 'bg-green-500/20 text-green-300' :
                      p.status === 'falhou' ? 'bg-red-500/20 text-red-300' :
                      'bg-yellow-500/20 text-yellow-300'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <AdminPagamentoActions
                      pagamentoId={p.id}
                      status={p.status}
                      presenteAtivo={presente?.status_ativo ?? false}
                      transacaoId={p.transacao_id}
                    />
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(pagamentos ?? []).length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhum pagamento encontrado.</p>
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
