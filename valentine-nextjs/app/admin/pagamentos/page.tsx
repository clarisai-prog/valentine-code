import { supabaseAdmin } from '@/lib/supabase/admin'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import { AdminButton } from '@/components/admin/ui/AdminButton'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from '@/components/admin/ui/AdminTable'
import AdminPagamentoActions from '@/components/admin/AdminPagamentoActions'
import AdminFinanceiroResumo from '@/components/admin/AdminFinanceiroResumo'
import { QrCode, CreditCard } from 'lucide-react'
import { AdminPageTransition } from '@/components/admin/ui/AdminPageTransition'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ status?: string; metodo?: string; ambiente?: string; page?: string }>
}

const statusBadge = (s: string): 'pending' | 'approved' | 'failed' => {
  if (s === 'aprovado') return 'approved'
  if (s === 'falhou') return 'failed'
  return 'pending'
}

const releaseBadge = (s: string | null): 'released' | 'pending' | 'blocked' | 'inactive' => {
  if (s === 'released') return 'released'
  if (s === 'blocked') return 'blocked'
  if (s === 'pending') return 'pending'
  return 'inactive'
}

export default async function AdminPagamentos({ searchParams }: SearchProps) {
  const { status = '', metodo = '', ambiente = '', page: pageStr = '1' } = await searchParams
  const page = Math.max(1, Number(pageStr))
  const limit = 50
  const offset = (page - 1) * limit

  const db = supabaseAdmin()

  // ── Dados para tabela ─────────────────────────────────────────────────
  let query = db
    .from('pagamentos_presentes')
    .select(
      'id, presente_id, tipo, transacao_id, valor, metodo, status, payment_method_id, net_received_amount, installments, installment_amount, money_release_status, live_mode, mp_payment_id, created_at',
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (status) query = query.eq('status', status as 'pendente' | 'aprovado' | 'falhou')
  if (metodo) query = query.eq('payment_method_id', metodo)
  if (ambiente === 'producao') query = query.eq('live_mode', true)
  if (ambiente === 'teste') query = query.eq('live_mode', false)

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

  // ── Dados para dashboard financeiro (últimos 90 dias) ─────────────────
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  const { data: allPagamentos } = await db
    .from('pagamentos_presentes')
    .select('status, transaction_amount, net_received_amount, payment_method_id, date_created, money_release_status, live_mode')
    .gte('date_created', ninetyDaysAgo)

  const total = count ?? 0
  const totalPages = Math.ceil(total / limit)

  return (
    <AdminPageTransition>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Pagamentos</h1>
            <p className="text-[var(--color-text-muted)] text-sm">{total} transações</p>
          </div>
        </div>

        {/* Dashboard Financeiro */}
        <AdminFinanceiroResumo payments={allPagamentos ?? []} />

        <div className="flex items-center justify-end mb-6">
          <AdminButton href="/api/admin/pagamentos/export" variant="secondary" size="sm">
            Exportar CSV
          </AdminButton>
        </div>

        <form className="flex flex-wrap gap-2 mb-6">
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
          <select
            name="ambiente"
            defaultValue={ambiente}
            className="bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all"
          >
            <option value="">Todos os ambientes</option>
            <option value="producao">Produção</option>
            <option value="teste">Teste</option>
          </select>
          <AdminButton type="submit" variant="secondary" size="sm">Filtrar</AdminButton>
        </form>

        <AdminTable>
          <AdminTableHead>
            <AdminTableHeaderCell>Usuário</AdminTableHeaderCell>
            <AdminTableHeaderCell>Presente</AdminTableHeaderCell>
            <AdminTableHeaderCell>Valor</AdminTableHeaderCell>
            <AdminTableHeaderCell>Método</AdminTableHeaderCell>
            <AdminTableHeaderCell>Status</AdminTableHeaderCell>
            <AdminTableHeaderCell>Liberação</AdminTableHeaderCell>
            <AdminTableHeaderCell>Ações</AdminTableHeaderCell>
            <AdminTableHeaderCell>Criado em</AdminTableHeaderCell>
          </AdminTableHead>
          <AdminTableBody>
            {(pagamentos ?? []).map((p) => {
              const presente = presenteMap.get(p.presente_id)
              const isPix = p.payment_method_id === 'pix'
              return (
                <AdminTableRow key={p.id}>
                  <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                    {userMap.get(presente?.usuario_id ?? '') ?? '—'}
                  </AdminTableCell>
                  <AdminTableCell className="text-[var(--color-text)]">
                    {presente
                      ? `${presente.nome_criador} → ${presente.nome_destinatario}`
                      : p.presente_id}
                  </AdminTableCell>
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
                  <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                    {new Date(p.created_at).toLocaleDateString('pt-BR')}
                  </AdminTableCell>
                </AdminTableRow>
              )
            })}
          </AdminTableBody>
        </AdminTable>

        {(pagamentos ?? []).length === 0 && (
          <AdminTableEmpty
            title="Nenhum pagamento encontrado"
            description="Tente ajustar os filtros de busca."
          />
        )}

        {totalPages > 1 && (
          <div className="flex gap-2 mt-4 justify-end">
            {page > 1 && (
              <AdminButton href={`?status=${status}&metodo=${metodo}&ambiente=${ambiente}&page=${page - 1}`} variant="secondary" size="sm">
                ← Anterior
              </AdminButton>
            )}
            <span className="px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
              {page} / {totalPages}
            </span>
            {page < totalPages && (
              <AdminButton href={`?status=${status}&metodo=${metodo}&ambiente=${ambiente}&page=${page + 1}`} variant="secondary" size="sm">
                Próxima →
              </AdminButton>
            )}
          </div>
        )}
      </div>
    </AdminPageTransition>
  )
}
