import { supabaseAdmin } from '@/lib/supabase/admin'
import Link from 'next/link'
import AdminSolicitacoesList from '@/components/admin/AdminSolicitacoesList'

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

  // TODO: buscar da tabela solicitacoes_usuario quando existir
  const db = supabaseAdmin()
  const { data: solicitacoes } = await db
    .from('solicitacoes_usuario')
    .select('id, pagamento_id, usuario_id, tipo, motivo, status, created_at')
    .order('created_at', { ascending: false })

  // Mock data enquanto a tabela não existe
  const mockSolicitacoes: Solicitacao[] = [
    {
      id: 'mock-sol-1',
      pagamento_id: 'mock-pag-1',
      usuario_id: 'mock-user-1',
      usuario_email: 'usuario@exemplo.com',
      tipo: 'reembolso',
      motivo: 'Solicito reembolso porque comprei por engano.',
      status: 'pendente',
      created_at: new Date().toISOString(),
    },
  ]

  const data: Solicitacao[] = (solicitacoes?.length ?? 0) > 0
    ? (solicitacoes as unknown as Solicitacao[])
    : mockSolicitacoes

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
          <h1 className="text-2xl font-bold text-white mb-1">Solicitações de Usuários</h1>
          <p className="text-white/30 text-sm">Cancelamentos e reembolsos solicitados</p>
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
          <Link href="/admin/pagamentos/webhooks" className="px-3 py-1.5 rounded-md text-sm text-white/40 hover:text-white/80 hover:bg-white/5 transition-colors">
            Webhooks
          </Link>
          <span className="px-3 py-1.5 rounded-md text-sm bg-white/10 text-white">Solicitações</span>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {tabs.map((t) => {
          const active = status === t.key
          return (
            <a
              key={t.key}
              href={`?status=${t.key}`}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-white/10 text-white'
                  : 'bg-white/5 text-white/40 hover:text-white/80 hover:bg-white/10'
              }`}
            >
              {t.label} <span className="text-white/30">({t.count})</span>
            </a>
          )
        })}
      </div>

      <AdminSolicitacoesList solicitacoes={data} filterStatus={status as 'pendente' | 'aprovado' | 'rejeitado' | 'todos'} />
    </div>
  )
}
