import { supabaseAdmin } from '@/lib/supabase/admin'
import AdminPagamentoActions from '@/components/admin/AdminPagamentoActions'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from '@/components/admin/ui/AdminTable'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import { AdminButton } from '@/components/admin/ui/AdminButton'
import { AdminCard } from '@/components/admin/ui/AdminCard'
import AdminFinanceiroResumo from '@/components/admin/AdminFinanceiroResumo'
import { QrCode, CreditCard } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ status?: string; tipo?: string; metodo?: string; page?: string }>
}

const statusBadge = (s: string): 'pending' | 'approved' | 'failed' | 'inactive' => {
  if (s === 'aprovado') return 'approved'
  if (s === 'falhou') return 'failed'
  if (s === 'cancelado' || s === 'reembolsado' || s === 'desativado') return 'inactive'
  return 'pending'
}

const releaseBadge = (s: string | null): 'released' | 'pending' | 'blocked' | 'inactive' => {
  if (s === 'released') return 'released'
  if (s === 'blocked') return 'blocked'
  if (s === 'pending') return 'pending'
  return 'inactive'
}

export default async function AdminPagamentosOneTime({ searchParams }: SearchProps) {
  const { status = '', tipo = '', metodo = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  let query = db
    .from('pagamentos_presentes')
    .select(
      'id, presente_id, tipo, transacao_id, valor, metodo, status, payment_method_id, net_received_amount, installments, installment_amount, money_release_status, live_mode, mp_payment_id, created_at',
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (status) query = query.eq('status', status as 'pendente' | 'aprovado' | 'falhou')
  if (tipo) query = query.eq('tipo', tipo as 'plano' | 'addon_jogo')
  if (metodo) query = query.eq('payment_method_id', metodo)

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
  const { data: allPagamentos } = await db.from('pagamentos_presentes').select('valor, status, transaction_amount, net_received_amount, payment_method_id, date_created, money_release_status, live_mode')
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
      <div className="flex flex-col xl:flex-row items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Pagamentos One-time</h1>
          <p className="text-[var(--color-text-muted)] text-sm">{total} transações</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <AdminCard
            label="Aprovado"
            value={`R$ ${totalAprovado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            className="min-w-[140px] border-l-2 border-l-[#2A8B7A]"
          />
          <AdminCard
            label="Pendente"
            value={`R$ ${totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            className="min-w-[140px] border-l-2 border-l-[#B8860B]"
          />
          <AdminCard
            label="Falhou"
            value={`R$ ${totalFalhou.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            className="min-w-[140px] border-l-2 border-l-[#C94A4A]"
          />
          {!!pendentesAntigos && (
            <AdminCard
              label="Pendente > 24h"
              value={String(pendentesAntigos)}
              className="min-w-[140px] border-l-2 border-l-[#B8860B]"
            />
          )}
        </div>
      </div>

      {/* Dashboard Financeiro */}
      <AdminFinanceiroResumo payments={allPagamentos ?? []} />

      <div className="flex items-center justify-end mb-6">
        <AdminButton href="/api/admin/pagamentos/export" variant="secondary" size="sm">
          Exportar CSV
        </AdminButton>
      </div>

      <form className="flex flex-wrap gap-3 mb-6">
        <select
          name="status"
          defaultValue={status}
          className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
        >
          <option value="">Todos os status</option>
          <option value="pendente">Pendente</option>
          <option value="aprovado">Aprovado</option>
          <option value="falhou">Falhou</option>
        </select>
        <select
          name="tipo"
          defaultValue={tipo}
          className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
        >
          <option value="">Todos os tipos</option>
          <option value="plano">Plano</option>
          <option value="addon_jogo">Add-on Jogo</option>
        </select>
        <select
          name="metodo"
          defaultValue={metodo}
          className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
        >
          <option value="">Todos os métodos</option>
          <option value="pix">PIX</option>
          <option value="visa">Visa</option>
          <option value="mastercard">Mastercard</option>
          <option value="elo">Elo</option>
          <option value="amex">Amex</option>
        </select>
        <AdminButton type="submit" variant="secondary" size="sm">Filtrar</AdminButton>
      </form>

      <AdminTable>
        <AdminTableHead>
          <AdminTableHeaderCell>Presente</AdminTableHeaderCell>
          <AdminTableHeaderCell>Usuário</AdminTableHeaderCell>
          <AdminTableHeaderCell>Tipo</AdminTableHeaderCell>
          <AdminTableHeaderCell>Valor</AdminTableHeaderCell>
          <AdminTableHeaderCell>Método</AdminTableHeaderCell>
          <AdminTableHeaderCell>Status</AdminTableHeaderCell>
          <AdminTableHeaderCell>Liberação</AdminTableHeaderCell>
          <AdminTableHeaderCell>Ações</AdminTableHeaderCell>
          <AdminTableHeaderCell align="right" />
        </AdminTableHead>
        <AdminTableBody>
          {(pagamentos ?? []).map((p) => {
            const presente = presenteMap.get(p.presente_id)
            const isPix = p.payment_method_id === 'pix'
            return (
              <AdminTableRow key={p.id}>
                <AdminTableCell className="text-[var(--color-text)] text-xs">
                  {presente ? `${presente.nome_criador} → ${presente.nome_destinatario}` : '—'}
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                  {presente ? userMap.get(presente.usuario_id) ?? '—' : '—'}
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-variant)] text-xs">{p.tipo}</AdminTableCell>
                <AdminTableCell>
                  <div className="flex flex-col">
                    <span className="text-[var(--color-text)]">
                      R$ {Number(p.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                    {p.net_received_amount !== null && p.net_received_amount !== Number(p.valor) && (
                      <span className="text-[10px] text-[var(--color-text-muted)]">
                        líq. R$ {Number(p.net_received_amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </div>
                </AdminTableCell>
                <AdminTableCell>
                  <div className="flex items-center gap-1.5 text-[var(--color-text-variant)] text-xs">
                    {isPix ? <QrCode size={13} /> : <CreditCard size={13} />}
                    <span className="capitalize">{p.payment_method_id ?? p.metodo ?? '—'}</span>
                    {p.installments && p.installments > 1 && (
                      <span className="text-[10px] text-[var(--color-text-muted)]">
                        {p.installments}x
                      </span>
                    )}
                  </div>
                </AdminTableCell>
                <AdminTableCell>
                  <div className="flex items-center gap-1.5">
                    <AdminBadge variant={statusBadge(p.status)}>{p.status}</AdminBadge>
                    {p.live_mode === false && (
                      <AdminBadge variant="test">TESTE</AdminBadge>
                    )}
                  </div>
                </AdminTableCell>
                <AdminTableCell>
                  <AdminBadge variant={releaseBadge(p.money_release_status)}>
                    {p.money_release_status ?? '—'}
                  </AdminBadge>
                </AdminTableCell>
                <AdminTableCell>
                  <AdminPagamentoActions
                    pagamentoId={p.id}
                    status={p.status}
                    presenteAtivo={presente?.status_ativo ?? false}
                    transacaoId={p.transacao_id}
                  />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <AdminButton href={`/admin/pagamentos/transacao/${p.id}`} variant="ghost" size="sm">
                    ver →
                  </AdminButton>
                </AdminTableCell>
              </AdminTableRow>
            )
          })}
        </AdminTableBody>
      </AdminTable>

      {(pagamentos ?? []).length === 0 && (
        <AdminTableEmpty
          title="Nenhuma transação encontrada"
          description="Tente ajustar os filtros de busca."
        />
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <AdminButton
              href={`?status=${status}&tipo=${tipo}&metodo=${metodo}&page=${page - 1}`}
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
              href={`?status=${status}&tipo=${tipo}&metodo=${metodo}&page=${page + 1}`}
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
}
