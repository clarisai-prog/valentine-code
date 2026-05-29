import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import AdminPagamentoActions from '@/components/admin/AdminPagamentoActions'
import AdminGatewayRawCard from '@/components/admin/AdminGatewayRawCard'
import { AdminBadge } from '@/components/admin/ui/AdminBadge'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

const statusBadge = (s: string): 'pending' | 'approved' | 'failed' => {
  if (s === 'aprovado') return 'approved'
  if (s === 'falhou') return 'failed'
  return 'pending'
}

export default async function AdminTransacaoDetail({ params }: Props) {
  const { id } = await params
  const db = supabaseAdmin()

  const { data: pagamento } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, tipo, transacao_id, valor, metodo, status, gateway_raw, created_at')
    .eq('id', id)
    .single()

  if (!pagamento) notFound()

  const { data: presente } = await db
    .from('presentes')
    .select('id, nome_criador, nome_destinatario, usuario_id, status_ativo, plano_tipo, link_hash')
    .eq('id', pagamento.presente_id)
    .single()

  const { data: user } = presente
    ? await db.from('profiles').select('id, email, full_name').eq('id', presente.usuario_id).single()
    : { data: null }

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/admin/pagamentos"
          className="flex items-center gap-1 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
        >
          <ArrowLeft size={14} /> Voltar para pagamentos
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Transação One-time</h1>
      <p className="text-[var(--color-text-muted)] text-sm font-mono mb-6">{pagamento.id}</p>

      {/* Ações */}
      <div className="mb-6">
        <AdminPagamentoActions
          pagamentoId={pagamento.id}
          status={pagamento.status}
          presenteAtivo={presente?.status_ativo ?? false}
          transacaoId={pagamento.transacao_id}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="glass rounded-xl p-5">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1">Status</p>
          <p className="text-lg font-semibold">
            <AdminBadge variant={statusBadge(pagamento.status)}>
              {pagamento.status}
            </AdminBadge>
          </p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1">Valor</p>
          <p className="text-lg font-semibold text-[var(--color-text)]">
            R$ {Number(pagamento.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1">Método</p>
          <p className="text-lg font-semibold text-[var(--color-text)]">{pagamento.metodo ?? '—'}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-1">Tipo</p>
          <p className="text-lg font-semibold text-[var(--color-text)]">{pagamento.tipo}</p>
        </div>
      </div>

      {presente && (
        <div className="glass rounded-xl p-5 mb-8">
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-3">Presente</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[var(--color-text-muted)] text-xs">De → Para</p>
              <p className="text-[var(--color-text)]">{presente.nome_criador} → {presente.nome_destinatario}</p>
            </div>
            <div>
              <p className="text-[var(--color-text-muted)] text-xs">Usuário</p>
              <p className="text-[var(--color-text)]">{user?.full_name ?? user?.email ?? presente.usuario_id}</p>
            </div>
            <div>
              <p className="text-[var(--color-text-muted)] text-xs">E-mail</p>
              <p className="text-[var(--color-text)]">{user?.email ?? '—'}</p>
            </div>
            <div>
              <p className="text-[var(--color-text-muted)] text-xs">Status do presente</p>
              <p className="text-[var(--color-text)]">{presente.status_ativo ? 'Ativo' : 'Inativo'}</p>
            </div>
            <div>
              <p className="text-[var(--color-text-muted)] text-xs">Plano tipo</p>
              <p className="text-[var(--color-text)]">{presente.plano_tipo}</p>
            </div>
            <div>
              <p className="text-[var(--color-text-muted)] text-xs">Link do presente</p>
              <p className="text-[var(--color-text)]">
                {presente.link_hash ? (
                  <a
                    href={`/p/${presente.link_hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[var(--ori-rose-primary)] hover:text-[var(--ori-rose-dark)]"
                  >
                    → Ver presente
                  </a>
                ) : '—'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mb-3">Gateway Response</p>
        <AdminGatewayRawCard gatewayRaw={pagamento.gateway_raw} />
      </div>
    </div>
  )
}
