import { supabaseAdmin } from '@/lib/supabase/admin'
import { AdminCard } from '@/components/admin/ui/AdminCard'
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
import { DollarSign, CreditCard } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ status?: string; page?: string }>
}

import { AdminPageTransition } from '@/components/admin/ui/AdminPageTransition'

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

  const statusBadge = (s: string): 'pending' | 'approved' | 'failed' => {
    if (s === 'aprovado') return 'approved'
    if (s === 'falhou') return 'failed'
    return 'pending'
  }

  return (
    <AdminPageTransition>
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Pagamentos</h1>
          <p className="text-[var(--color-text-muted)] text-sm">{total} pagamentos one-time</p>
        </div>
        <AdminCard
          label="Receita total"
          value={`R$ ${totalOneTime.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          className="sm:min-w-[200px]"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex gap-1 bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg p-1">
          <span className="px-3 py-1.5 rounded-md text-sm bg-[var(--glass-bg-mid)] text-[var(--color-text)] font-medium">
            One-time
          </span>
          <Link
            href="/admin/pagamentos/webhooks"
            className="px-3 py-1.5 rounded-md text-sm text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-all"
          >
            Webhooks
          </Link>
          <Link
            href="/admin/pagamentos/solicitacoes"
            className="px-3 py-1.5 rounded-md text-sm text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-all"
          >
            Solicitações
          </Link>
        </div>
        <AdminButton href="/api/admin/pagamentos/export" variant="secondary" size="sm">
          Exportar CSV
        </AdminButton>
      </div>

      <form className="flex gap-2 mb-6">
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
        <AdminButton type="submit" variant="secondary" size="sm">Filtrar</AdminButton>
      </form>

      <AdminTable>
        <AdminTableHead>
          <AdminTableHeaderCell>Usuário</AdminTableHeaderCell>
          <AdminTableHeaderCell>Presente</AdminTableHeaderCell>
          <AdminTableHeaderCell>Valor</AdminTableHeaderCell>
          <AdminTableHeaderCell>Método</AdminTableHeaderCell>
          <AdminTableHeaderCell>Status</AdminTableHeaderCell>
          <AdminTableHeaderCell>Ações</AdminTableHeaderCell>
          <AdminTableHeaderCell>Criado em</AdminTableHeaderCell>
        </AdminTableHead>
        <AdminTableBody>
          {(pagamentos ?? []).map((p) => {
            const presente = presenteMap.get(p.presente_id)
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
                <AdminTableCell className="text-[var(--color-text-variant)]">
                  R$ {Number(p.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </AdminTableCell>
                <AdminTableCell className="text-[var(--color-text-variant)]">
                  {p.metodo ?? '—'}
                </AdminTableCell>
                <AdminTableCell>
                  <AdminBadge variant={statusBadge(p.status)}>
                    {p.status}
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
          description="Tente ajustar os filtros de status."
        />
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-end">
          {page > 1 && (
            <AdminButton href={`?status=${status}&page=${page - 1}`} variant="secondary" size="sm">
              ← Anterior
            </AdminButton>
          )}
          <span className="px-3 py-1.5 text-xs text-[var(--color-text-muted)]">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <AdminButton href={`?status=${status}&page=${page + 1}`} variant="secondary" size="sm">
              Próxima →
            </AdminButton>
          )}
        </div>
      )}
    </div>
    </AdminPageTransition>
  )
}
