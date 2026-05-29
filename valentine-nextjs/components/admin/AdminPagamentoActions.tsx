'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminConfirmModal from './AdminConfirmModal'

interface Props {
  pagamentoId: string
  status: 'pendente' | 'aprovado' | 'falhou' | string
  presenteAtivo?: boolean
  transacaoId?: string | null
  onAction?: () => void
}

type ConfirmState =
  | { type: 'idle' }
  | { type: 'confirming'; action: 'cancelar' | 'reembolsar' | 'desativar' }
  | { type: 'loading'; action: 'cancelar' | 'reembolsar' | 'desativar' }
  | { type: 'error'; action: 'cancelar' | 'reembolsar' | 'desativar'; message: string }

const CONFIG = {
  cancelar: {
    title: 'Cancelar order no Mercado Pago',
    description: 'O presente permanecerá inativo e o usuário não será cobrado. Esta ação não pode ser desfeita.',
    confirmLabel: 'Cancelar order',
    variant: 'warning' as const,
  },
  reembolsar: {
    title: 'Reembolsar pagamento',
    description: 'O valor será devolvido ao comprador via Mercado Pago e o presente será desativado. Esta ação não pode ser desfeita.',
    confirmLabel: 'Reembolsar',
    variant: 'danger' as const,
  },
  desativar: {
    title: 'Desativar presente',
    description: 'O usuário perderá acesso ao presente. Não gera reembolso automático. Use esta ação apenas em casos de fraude ou chargeback manual.',
    confirmLabel: 'Desativar presente',
    variant: 'danger' as const,
  },
}

export default function AdminPagamentoActions({
  pagamentoId,
  status,
  presenteAtivo = false,
  onAction,
}: Props) {
  const router = useRouter()
  const [state, setState] = useState<ConfirmState>({ type: 'idle' })

  const openConfirm = (action: 'cancelar' | 'reembolsar' | 'desativar') => {
    setState({ type: 'confirming', action })
  }

  const closeConfirm = () => {
    setState({ type: 'idle' })
  }

  const execute = async () => {
    if (state.type !== 'confirming') return
    const action = state.action
    setState({ type: 'loading', action })

    try {
      const res = await fetch(`/api/admin/pagamentos/${pagamentoId}/${action.replace('_', '-')}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao executar ação')

      setState({ type: 'idle' })
      onAction?.()
      router.refresh()
    } catch (err) {
      setState({
        type: 'error',
        action,
        message: err instanceof Error ? err.message : 'Erro desconhecido',
      })
    }
  }

  const currentAction = state.type !== 'idle' ? state.action : null
  const config = currentAction ? CONFIG[currentAction] : null

  return (
    <div className="flex items-center gap-2">
      {status === 'pendente' && (
        <button
          onClick={() => openConfirm('cancelar')}
          aria-label="Cancelar order no Mercado Pago"
          className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#C94A4A] hover:border-[rgba(201,74,74,0.30)] transition-colors"
        >
          Cancelar
        </button>
      )}

      {status === 'aprovado' && (
        <>
          <button
            onClick={() => openConfirm('reembolsar')}
            aria-label="Reembolsar pagamento"
            className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#C94A4A] hover:border-[rgba(201,74,74,0.30)] transition-colors"
          >
            Reembolsar
          </button>
          {presenteAtivo && (
            <button
              onClick={() => openConfirm('desativar')}
              aria-label="Desativar presente manualmente"
              className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#B8860B] hover:border-[rgba(212,160,74,0.30)] transition-colors"
            >
              Desativar
            </button>
          )}
        </>
      )}

      {config && (
        <AdminConfirmModal
          open={state.type === 'confirming' || state.type === 'loading' || state.type === 'error'}
          title={config.title}
          description={config.description}
          confirmLabel={config.confirmLabel}
          variant={config.variant}
          onConfirm={execute}
          onCancel={closeConfirm}
          loading={state.type === 'loading'}
          error={state.type === 'error' ? state.message : null}
        />
      )}
    </div>
  )
}
