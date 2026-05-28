'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminConfirmModal from './AdminConfirmModal'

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

interface Props {
  solicitacoes: Solicitacao[]
  filterStatus?: 'pendente' | 'aprovado' | 'rejeitado' | 'todos'
}

type ResolveState =
  | { type: 'idle' }
  | { type: 'confirming'; id: string; action: 'aprovar' | 'rejeitar' }
  | { type: 'loading'; id: string; action: 'aprovar' | 'rejeitar' }
  | { type: 'error'; id: string; action: 'aprovar' | 'rejeitar'; message: string }

const TIPO_COLORS = {
  cancelamento: 'bg-yellow-500/20 text-yellow-300',
  reembolso: 'bg-red-500/20 text-red-300',
}

const STATUS_COLORS = {
  pendente: 'bg-yellow-500/20 text-yellow-300',
  aprovado: 'bg-green-500/20 text-green-300',
  rejeitado: 'bg-gray-500/20 text-gray-300',
}

export default function AdminSolicitacoesList({ solicitacoes, filterStatus = 'todos' }: Props) {
  const router = useRouter()
  const [state, setState] = useState<ResolveState>({ type: 'idle' })

  const filtered = filterStatus === 'todos'
    ? solicitacoes
    : solicitacoes.filter((s) => s.status === filterStatus)

  const openConfirm = (id: string, action: 'aprovar' | 'rejeitar') => {
    setState({ type: 'confirming', id, action })
  }

  const closeConfirm = () => setState({ type: 'idle' })

  const execute = async () => {
    if (state.type !== 'confirming') return
    const { id, action } = state
    setState({ type: 'loading', id, action })

    try {
      const res = await fetch(`/api/admin/solicitacoes/${id}/resolver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao resolver solicitação')

      setState({ type: 'idle' })
      router.refresh()
    } catch (err) {
      setState({
        type: 'error',
        id,
        action,
        message: err instanceof Error ? err.message : 'Erro desconhecido',
      })
    }
  }

  const current = state.type !== 'idle' ? state : null
  const confirmConfig = current
    ? {
        aprovar: {
          title: 'Aprovar solicitação',
          description: 'A ação correspondente será executada automaticamente (cancelar order ou reembolsar).',
          confirmLabel: 'Aprovar e executar',
          variant: 'info' as const,
        },
        rejeitar: {
          title: 'Rejeitar solicitação',
          description: 'O usuário será notificado que a solicitação foi rejeitada.',
          confirmLabel: 'Rejeitar',
          variant: 'warning' as const,
        },
      }[current.action]
    : null

  return (
    <>
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">Usuário</th>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-left px-4 py-3">Motivo</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Data</th>
              <th className="text-left px-4 py-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 text-white/70 text-xs">{s.usuario_email ?? s.usuario_id}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${TIPO_COLORS[s.tipo]}`}>
                    {s.tipo === 'cancelamento' ? 'Cancelamento' : 'Reembolso'}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/60 text-xs max-w-xs truncate">{s.motivo ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[s.status]}`}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/30 text-xs">
                  {new Date(s.created_at).toLocaleString('pt-BR')}
                </td>
                <td className="px-4 py-3">
                  {s.status === 'pendente' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => openConfirm(s.id, 'aprovar')}
                        className="px-2.5 py-1 text-xs bg-green-500/10 border border-green-500/30 rounded-md text-green-300 hover:bg-green-500/20 transition-colors"
                      >
                        Aprovar
                      </button>
                      <button
                        onClick={() => openConfirm(s.id, 'rejeitar')}
                        className="px-2.5 py-1 text-xs bg-white/5 border border-white/10 rounded-md text-white/50 hover:text-red-300 hover:border-red-500/30 transition-colors"
                      >
                        Rejeitar
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="text-center text-white/20 py-8 text-sm">Nenhuma solicitação encontrada.</p>
        )}
      </div>

      {confirmConfig && current && (
        <AdminConfirmModal
          open={state.type === 'confirming' || state.type === 'loading' || state.type === 'error'}
          title={confirmConfig.title}
          description={confirmConfig.description}
          confirmLabel={confirmConfig.confirmLabel}
          variant={confirmConfig.variant}
          onConfirm={execute}
          onCancel={closeConfirm}
          loading={state.type === 'loading'}
          error={state.type === 'error' ? state.message : null}
        />
      )}
    </>
  )
}
