'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminConfirmModal from './AdminConfirmModal'
import AdminPagamentoDetalhes from './AdminPagamentoDetalhes'
import {
  Ban,
  RotateCcw,
  Eye,
  RefreshCw,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react'

interface Props {
  pagamentoId: string
  status: 'pendente' | 'aprovado' | 'falhou' | string
  presenteAtivo?: boolean
  transacaoId?: string | null
  paymentMethodId?: string | null
  onAction?: () => void
}

type ConfirmAction = 'cancelar' | 'reembolsar' | 'reembolso_parcial' | 'desativar' | 'reativar'

type ConfirmState =
  | { type: 'idle' }
  | { type: 'confirming'; action: ConfirmAction }
  | { type: 'loading'; action: ConfirmAction }
  | { type: 'error'; action: ConfirmAction; message: string }

const CONFIG: Record<ConfirmAction, { title: string; description: string; confirmLabel: string; variant: 'warning' | 'danger' }> = {
  cancelar: {
    title: 'Cancelar order no Mercado Pago',
    description: 'O presente permanecerá inativo e o usuário não será cobrado. Esta ação não pode ser desfeita.',
    confirmLabel: 'Cancelar order',
    variant: 'warning',
  },
  reembolsar: {
    title: 'Reembolsar pagamento',
    description: 'O valor será devolvido ao comprador via Mercado Pago e o presente será desativado. Esta ação não pode ser desfeita.',
    confirmLabel: 'Reembolsar total',
    variant: 'danger',
  },
  reembolso_parcial: {
    title: 'Reembolso parcial',
    description: 'Informe o valor a ser reembolsado. O presente será desativado.',
    confirmLabel: 'Reembolsar parcial',
    variant: 'danger',
  },
  desativar: {
    title: 'Desativar presente',
    description: 'O usuário perderá acesso ao presente. Não gera reembolso automático. Use esta ação apenas em casos de fraude ou chargeback manual.',
    confirmLabel: 'Desativar presente',
    variant: 'danger',
  },
  reativar: {
    title: 'Reativar presente',
    description: 'O usuário recuperará acesso ao presente. Não gera cobrança.',
    confirmLabel: 'Reativar presente',
    variant: 'warning',
  },
}

export default function AdminPagamentoActions({
  pagamentoId,
  status,
  presenteAtivo = false,
  paymentMethodId,
  onAction,
}: Props) {
  const router = useRouter()
  const [state, setState] = useState<ConfirmState>({ type: 'idle' })
  const [showDetails, setShowDetails] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const openConfirm = (action: ConfirmAction) => {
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
      const endpoint = action === 'reembolso_parcial'
        ? `/api/admin/pagamentos/${pagamentoId}/reembolso-parcial`
        : `/api/admin/pagamentos/${pagamentoId}/${action.replace('_', '-')}`

      const body = action === 'reembolso_parcial'
        ? JSON.stringify({ valor: undefined }) // TODO: input de valor
        : undefined

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        ...(body ? { body } : {}),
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

  const handleSync = async () => {
    setSyncing(true)
    try {
      const res = await fetch(`/api/admin/pagamentos/${pagamentoId}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao sincronizar')
      router.refresh()
    } catch (err) {
      console.error('Sync error:', err)
    } finally {
      setSyncing(false)
    }
  }

  const currentAction = state.type !== 'idle' ? state.action : null
  const config = currentAction ? CONFIG[currentAction] : null

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Ações por status */}
      {status === 'pendente' && (
        <>
          <button
            onClick={() => openConfirm('cancelar')}
            aria-label="Cancelar order"
            className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#C94A4A] hover:border-[rgba(201,74,74,0.30)] transition-colors flex items-center gap-1"
          >
            <Ban size={12} />
            Cancelar
          </button>
          {paymentMethodId === 'pix' && (
            <button
              onClick={() => { /* TODO: reenviar PIX */ }}
              aria-label="Reenviar PIX"
              className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#5B9BD5] hover:border-[rgba(91,155,213,0.30)] transition-colors"
            >
              Reenviar PIX
            </button>
          )}
        </>
      )}

      {status === 'aprovado' && (
        <>
          <button
            onClick={() => openConfirm('reembolsar')}
            aria-label="Reembolsar"
            className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#C94A4A] hover:border-[rgba(201,74,74,0.30)] transition-colors flex items-center gap-1"
          >
            <RotateCcw size={12} />
            Reembolsar
          </button>
          <button
            onClick={() => openConfirm('reembolso_parcial')}
            aria-label="Reembolso parcial"
            className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#C94A4A] hover:border-[rgba(201,74,74,0.30)] transition-colors"
          >
            50%
          </button>
          {presenteAtivo ? (
            <button
              onClick={() => openConfirm('desativar')}
              aria-label="Desativar"
              className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#B8860B] hover:border-[rgba(212,160,74,0.30)] transition-colors flex items-center gap-1"
            >
              <ShieldAlert size={12} />
              Desativar
            </button>
          ) : (
            <button
              onClick={() => openConfirm('reativar')}
              aria-label="Reativar"
              className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#2A8B7A] hover:border-[rgba(42,139,122,0.30)] transition-colors flex items-center gap-1"
            >
              <CheckCircle2 size={12} />
              Reativar
            </button>
          )}
        </>
      )}

      {status === 'falhou' && (
        <button
          onClick={handleSync}
          disabled={syncing}
          aria-label="Sincronizar com MP"
          className="px-2.5 py-1 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-md text-[var(--color-text-muted)] hover:text-[#5B9BD5] hover:border-[rgba(91,155,213,0.30)] transition-colors flex items-center gap-1"
        >
          <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Sync...' : 'Sync MP'}
        </button>
      )}

      {/* Ver detalhes (universal) */}
      <button
        onClick={() => setShowDetails(true)}
        aria-label="Ver detalhes"
        className="px-2.5 py-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors flex items-center gap-1"
      >
        <Eye size={12} />
        Detalhes
      </button>

      {/* Modal de confirmação */}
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

      {/* Modal de detalhes */}
      {showDetails && (
        <AdminPagamentoDetalhes
          payment={{
            id: pagamentoId,
            mp_payment_id: null,
            status,
            status_detail: null,
            payment_method_id: paymentMethodId ?? null,
            transaction_amount: null,
            net_received_amount: null,
            total_paid_amount: null,
            installments: null,
            installment_amount: null,
            date_created: new Date().toISOString(),
            date_approved: null,
            money_release_date: null,
            money_release_status: null,
            payer_email: null,
            payer_document: null,
            payer_name: null,
            qr_code: null,
            ticket_url: null,
            live_mode: null,
            gateway_raw: null,
          }}
          onClose={() => setShowDetails(false)}
          onSync={handleSync}
        />
      )}
    </div>
  )
}
