'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminConfirmModal from './AdminConfirmModal'
import {
  AdminTable,
  AdminTableHead,
  AdminTableBody,
  AdminTableRow,
  AdminTableCell,
  AdminTableHeaderCell,
  AdminTableEmpty,
} from './ui/AdminTable'
import { AdminBadge } from './ui/AdminBadge'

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

  const tipoBadge = (tipo: string) => tipo === 'cancelamento' ? 'warning' : 'failed'
  const statusBadge = (s: string) =>
    s === 'pendente' ? 'pending' : s === 'aprovado' ? 'approved' : 'failed'

  return (
    <>
      <AdminTable>
        <AdminTableHead>
          <AdminTableHeaderCell>Usuário</AdminTableHeaderCell>
          <AdminTableHeaderCell>Tipo</AdminTableHeaderCell>
          <AdminTableHeaderCell>Motivo</AdminTableHeaderCell>
          <AdminTableHeaderCell>Status</AdminTableHeaderCell>
          <AdminTableHeaderCell>Data</AdminTableHeaderCell>
          <AdminTableHeaderCell>Ações</AdminTableHeaderCell>
        </AdminTableHead>
        <AdminTableBody>
          {filtered.map((s) => (
            <AdminTableRow key={s.id}>
              <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                {s.usuario_email ?? s.usuario_id}
              </AdminTableCell>
              <AdminTableCell>
                <AdminBadge variant={tipoBadge(s.tipo)}>
                  {s.tipo === 'cancelamento' ? 'Cancelamento' : 'Reembolso'}
                </AdminBadge>
              </AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-variant)] text-xs max-w-xs truncate">
                {s.motivo ?? '—'}
              </AdminTableCell>
              <AdminTableCell>
                <AdminBadge variant={statusBadge(s.status)}>
                  {s.status}
                </AdminBadge>
              </AdminTableCell>
              <AdminTableCell className="text-[var(--color-text-muted)] text-xs">
                {new Date(s.created_at).toLocaleString('pt-BR')}
              </AdminTableCell>
              <AdminTableCell>
                {s.status === 'pendente' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openConfirm(s.id, 'aprovar')}
                      className="px-2.5 py-1 text-xs bg-[rgba(105,234,203,0.15)] border border-[rgba(105,234,203,0.30)] rounded-md text-[#2A8B7A] hover:bg-[rgba(105,234,203,0.25)] transition-colors"
                    >
                      Aprovar
                    </button>
                    <button
                      onClick={() => openConfirm(s.id, 'rejeitar')}
                      className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#C94A4A] hover:border-[rgba(201,74,74,0.30)] transition-colors"
                    >
                      Rejeitar
                    </button>
                  </div>
                )}
              </AdminTableCell>
            </AdminTableRow>
          ))}
        </AdminTableBody>
      </AdminTable>

      {filtered.length === 0 && (
        <AdminTableEmpty
          title="Nenhuma solicitação encontrada"
          description="Não há solicitações de cancelamento ou reembolso no momento."
        />
      )}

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
