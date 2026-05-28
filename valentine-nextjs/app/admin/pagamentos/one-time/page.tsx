import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'
import AdminPagamentoActions from '@/components/admin/AdminPagamentoActions'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ status?: string; tipo?: string; metodo?: string; page?: string }>
}

const STATUS_COLORS: Record<string, string> = {
  pendente: 'bg-yellow-500/20 text-yellow-300',
  aprovado: 'bg-green-500/20 text-green-300',
  falhou: 'bg-red-500/20 text-red-300',
  cancelado: 'bg-gray-500/20 text-gray-300',
  reembolsado: 'bg-purple-500/20 text-purple-300',
  desativado: 'bg-orange-500/20 text-orange-300',
}

export default async function AdminPagamentosOneTime({ searchParams }: SearchProps) {
  const { status = '', tipo = '', metodo = '', page: pageStr = '1' } = await searchParams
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
  if (tipo) query = query.eq('tipo', tipo as 'plano' | 'addon_jogo')
  if (metodo) query = query.eq('metodo', metodo as 'mercadopago_pix' | 'mercadopago_cartao')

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

  // Resumo
  const { data: allPagamentos } = await db.from('pagamentos_presentes').select('valor, status')
  const totalAprovado = (allPagamentos ?? [])
    .filter((p) => p.status === 'aprovado')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)
  const totalPendente = (allPagamentos ?? [])
    .filter((p) => p.status === 'pendente')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)
  const totalFalhou = (allPagamentos ?? [])
    .filter((p) => p.status === 'falhou')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)

  // Ações pendentes: pagamentos pendente há > 24h
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count: pendentesAntigos } = await db
    .from('pagamentos_presentes')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pendente')
    .lt('created_at', oneDayAgo)

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Pagamentos One-time</h1>
          <p className="text-white/30 text-sm">{total} transações</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-right">
            <p className="text-white/30 text-xs uppercase tracking-wider">Aprovado</p>
            <p className="text-xl font-bold text-green-400">
              R$ {totalAprovado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-right">
            <p className="text-white/30 text-xs uppercase tracking-wider">Pendente</p>
            <p className="text-xl font-bold text-yellow-400">
              R$ {totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-right">
            <p className="text-white/30 text-xs uppercase tracking-wider">Falhou</p>
            <p className="text-xl font-bold text-red-400">
              R$ {totalFalhou.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          {!!pendentesAntigos && (
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl px-5 py-3 text-right">
              <p className="text-orange-300/60 text-xs uppercase tracking-wider">Pendente &gt; 24h</p>
              <p className="text-xl font-bold text-orange-300">{pendentesAntigos}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-lg p-1">
          <Link href="/admin/pagamentos" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            Assinaturas
          </Link>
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
        <select
          name="tipo"
          defaultValue={tipo}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
        >
          <option value="">Todos os tipos</option>
          <option value="plano">Plano</option>
          <option value="addon_jogo">Add-on Jogo</option>
        </select>
        <select
          name="metodo"
          defaultValue={metodo}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
        >
          <option value="">Todos os métodos</option>
          <option value="mercadopago_pix">PIX</option>
          <option value="mercadopago_cartao">Cartão</option>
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
              <th className="text-left px-4 py-3">Presente</th>
              <th className="text-left px-4 py-3">Usuário</th>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-left px-4 py-3">Valor</th>
              <th className="text-left px-4 py-3">Método</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Transação</th>
              <th className="text-left px-4 py-3">Criado em</th>
              <th className="text-left px-4 py-3">Ações</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(pagamentos ?? []).map((p) => {
              const presente = presenteMap.get(p.presente_id)
              return (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-white text-xs">
                    {presente ? `${presente.nome_criador} → ${presente.nome_destinatario}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-white/70 text-xs">
                    {presente ? userMap.get(presente.usuario_id) ?? '—' : '—'}
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs">{p.tipo}</td>
                  <td className="px-4 py-3 text-white">
                    R$ {Number(p.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs">{p.metodo ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[p.status] ?? 'bg-white/10 text-white/40'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/30 text-xs font-mono">{p.transacao_id ?? '—'}</td>
                  <td className="px-4 py-3 text-white/30 text-xs">
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3">
                    <AdminPagamentoActions
                      pagamentoId={p.id}
                      status={p.status}
                      presenteAtivo={presente?.status_ativo ?? false}
                      transacaoId={p.transacao_id}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/pagamentos/transacao/${p.id}`} className="text-xs text-white/30 hover:text-white transition-colors">
                      ver →
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(pagamentos ?? []).length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhuma transação encontrada.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <a href={`?status=${status}&tipo=${tipo}&metodo=${metodo}&page=${page - 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              ← Anterior
            </a>
          )}
          <span className="px-3 py-1.5 text-xs text-white/30">{page} / {totalPages}</span>
          {page < totalPages && (
            <a href={`?status=${status}&tipo=${tipo}&metodo=${metodo}&page=${page + 1}`} className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white">
              Próxima →
            </a>
          )}
        </div>
      )}
    </div>
  )
}
