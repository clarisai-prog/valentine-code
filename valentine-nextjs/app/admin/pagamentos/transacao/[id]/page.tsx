import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import AdminPagamentoActions from '@/components/admin/AdminPagamentoActions'
import AdminGatewayRawCard from '@/components/admin/AdminGatewayRawCard'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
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
        <Link href="/admin/pagamentos" className="text-sm text-white/40 hover:text-white transition-colors">
          ← Voltar para pagamentos
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-white mb-1">Transação One-time</h1>
      <p className="text-white/30 text-sm font-mono mb-6">{pagamento.id}</p>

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
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Status</p>
          <p className={`text-lg font-semibold ${
            pagamento.status === 'aprovado' ? 'text-green-400' :
            pagamento.status === 'falhou' ? 'text-red-400' : 'text-yellow-400'
          }`}>
            {pagamento.status}
          </p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Valor</p>
          <p className="text-lg font-semibold text-white">
            R$ {Number(pagamento.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Método</p>
          <p className="text-lg font-semibold text-white">{pagamento.metodo ?? '—'}</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Tipo</p>
          <p className="text-lg font-semibold text-white">{pagamento.tipo}</p>
        </div>
      </div>

      {presente && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-8">
          <p className="text-white/30 text-xs uppercase tracking-wider mb-3">Presente</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-white/40 text-xs">De → Para</p>
              <p className="text-white">{presente.nome_criador} → {presente.nome_destinatario}</p>
            </div>
            <div>
              <p className="text-white/40 text-xs">Usuário</p>
              <p className="text-white">{user?.full_name ?? user?.email ?? presente.usuario_id}</p>
            </div>
            <div>
              <p className="text-white/40 text-xs">E-mail</p>
              <p className="text-white">{user?.email ?? '—'}</p>
            </div>
            <div>
              <p className="text-white/40 text-xs">Status do presente</p>
              <p className="text-white">{presente.status_ativo ? 'Ativo' : 'Inativo'}</p>
            </div>
            <div>
              <p className="text-white/40 text-xs">Plano tipo</p>
              <p className="text-white">{presente.plano_tipo}</p>
            </div>
            <div>
              <p className="text-white/40 text-xs">Link do presente</p>
              <p className="text-white">
                {presente.link_hash ? (
                  <a
                    href={`/p/${presente.link_hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-white/60 hover:text-white"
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
        <p className="text-white/30 text-xs uppercase tracking-wider mb-3">Gateway Response</p>
        <AdminGatewayRawCard gatewayRaw={pagamento.gateway_raw} />
      </div>
    </div>
  )
}
