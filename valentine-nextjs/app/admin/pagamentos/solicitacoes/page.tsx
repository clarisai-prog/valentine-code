import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'
import AdminSolicitacoesList from '@/components/admin/AdminSolicitacoesList'
import { AdminButton } from '@/components/admin/ui/AdminButton'

export const dynamic = 'force-dynamic'

interface SearchProps {
  searchParams: Promise<{ status?: string }>
}

interface Solicitacao {
  id: string
  pagamento_id: string
  usuario_id: string
  usuario_email?: string
  tipo: 'cancelamento' | 'reembolso'
  motivo?: string
  status: 'pendente' | 'aprovado' | 'rejeitado'
  created_at: string
}

const STATUS_LABELS: Record<string, string> = {
  pendente: 'Pendentes',
  aprovado: 'Aprovadas',
  rejeitado: 'Rejeitadas',
  todos: 'Todas',
}

export default async function AdminSolicitacoes({ searchParams }: SearchProps) {
  const { status = 'todos' } = await searchParams

  const db = supabaseAdmin()
  const { data: solicitacoes, error } = await db
    .from('solicitacoes_usuario')
    .select('id, pagamento_id, usuario_id, tipo, motivo, status, created_at, resolved_at, resolved_by')
    .order('created_at', { ascending: false })

  let data: Solicitacao[] = []

  if (!error && solicitacoes) {
    const usuarioIds = [...new Set(solicitacoes.map((s) => s.usuario_id))]
    const usersRes = usuarioIds.length > 0
      ? await db.from('profiles').select('id, email').in('id', usuarioIds)
      : { data: [] }

    const emailMap = new Map((usersRes.data ?? []).map((u) => [u.id, u.email]))

    data = solicitacoes.map((s) => ({
      ...s,
      usuario_email: emailMap.get(s.usuario_id) ?? undefined,
    })) as Solicitacao[]
  }

  const tabs: Array<{ key: string; label: string; count: number }> = [
    { key: 'todos', label: 'Todas', count: data.length },
    { key: 'pendente', label: 'Pendentes', count: data.filter((s) => s.status === 'pendente').length },
    { key: 'aprovado', label: 'Aprovadas', count: data.filter((s) => s.status === 'aprovado').length },
    { key: 'rejeitado', label: 'Rejeitadas', count: data.filter((s) => s.status === 'rejeitado').length },
  ]

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">
            Solicitações de Usuários
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm">
            Cancelamentos e reembolsos solicitados
          </p>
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
          <Link
            href="/admin/pagamentos/webhooks"
            className="px-3 py-1.5 rounded-md text-sm text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-all"
          >
            Webhooks
          </Link>
          <span className="px-3 py-1.5 rounded-md text-sm bg-[var(--glass-bg-mid)] text-[var(--color-text)] font-medium">
            Solicitações
          </span>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {tabs.map((t) => {
          const active = status === t.key
          return (
            <AdminButton
              key={t.key}
              href={`?status=${t.key}`}
              variant={active ? 'secondary' : 'ghost'}
              size="sm"
            >
              {t.label}{' '}
              <span className="text-[var(--color-text-muted)]">({t.count})</span>
            </AdminButton>
          )
        })}
      </div>

      <AdminSolicitacoesList
        solicitacoes={data}
        filterStatus={status as 'pendente' | 'aprovado' | 'rejeitado' | 'todos'}
      />
    </div>
  )
}
