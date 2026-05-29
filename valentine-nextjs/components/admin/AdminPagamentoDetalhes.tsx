'use client'

import { useState } from 'react'
import {
  X,
  QrCode,
  CreditCard,
  Mail,
  FileText,
  Download,
  RefreshCw,
  Clock,
  CheckCircle2,
  Ban,
} from 'lucide-react'
import { AdminBadge } from './ui/AdminBadge'
import { AdminButton } from './ui/AdminButton'

interface PaymentDetail {
  id: string
  mp_payment_id: number | null
  status: string
  status_detail: string | null
  payment_method_id: string | null
  transaction_amount: number | null
  net_received_amount: number | null
  total_paid_amount: number | null
  installments: number | null
  installment_amount: number | null
  date_created: string
  date_approved: string | null
  money_release_date: string | null
  money_release_status: string | null
  payer_email: string | null
  payer_document: string | null
  payer_name: string | null
  qr_code: string | null
  ticket_url: string | null
  live_mode: boolean | null
  gateway_raw: Record<string, unknown> | null
  presente?: {
    id: string
    nome_criador: string
    nome_destinatario: string
    status_ativo: boolean
  } | null
}

const STATUS_DETAIL_PT: Record<string, string> = {
  accredited: 'Pagamento creditado',
  pending_contingency: 'Pagamento pendente de contingência',
  pending_review_manual: 'Pagamento em revisão manual',
  cc_rejected_bad_filled_card_number: 'Número do cartão incorreto',
  cc_rejected_bad_filled_date: 'Data de validade incorreta',
  cc_rejected_bad_filled_security_code: 'CVV incorreto',
  cc_rejected_blacklist: 'Cartão na lista negra',
  cc_rejected_call_for_authorize: 'Cartão precisa de autorização',
  cc_rejected_card_disabled: 'Cartão desabilitado',
  cc_rejected_card_error: 'Erro no cartão',
  cc_rejected_duplicated_payment: 'Pagamento duplicado',
  cc_rejected_high_risk: 'Pagamento de alto risco',
  cc_rejected_insufficient_amount: 'Saldo insuficiente',
  cc_rejected_invalid_installments: 'Parcelamento inválido',
  cc_rejected_max_attempts: 'Máximo de tentativas atingido',
  cc_rejected_other_reason: 'Outro motivo',
}

interface Props {
  payment: PaymentDetail
  onClose: () => void
  onSync?: (id: string) => Promise<void>
}

export default function AdminPagamentoDetalhes({ payment, onClose, onSync }: Props) {
  const [syncing, setSyncing] = useState(false)

  const handleSync = async () => {
    if (!onSync) return
    setSyncing(true)
    try {
      await onSync(payment.id)
    } finally {
      setSyncing(false)
    }
  }

  const isPix = payment.payment_method_id === 'pix'
  const MethodIcon = isPix ? QrCode : CreditCard

  const feeAmount =
    payment.transaction_amount !== null && payment.net_received_amount !== null
      ? payment.transaction_amount - payment.net_received_amount
      : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-[var(--color-surface)] rounded-xl border border-[var(--ori-border)] shadow-lg w-full max-w-2xl max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-[var(--color-surface)] border-b border-[var(--ori-border)] px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[var(--glass-bg-low)]">
              <MethodIcon size={18} className="text-[var(--ori-rose-primary)]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--color-text)]">
                Pagamento #{payment.mp_payment_id ?? payment.id.slice(0, 8)}
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                {isPix ? 'PIX' : 'Cartão'} · {payment.payment_method_id}
              </p>
            </div>
            {payment.live_mode === false && (
              <AdminBadge variant="test">TESTE</AdminBadge>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status */}
          <div className={`p-4 rounded-lg border ${
            payment.status === 'aprovado'
              ? 'bg-[rgba(105,234,203,0.08)] border-[rgba(105,234,203,0.20)]'
              : payment.status === 'falhou'
              ? 'bg-[rgba(255,107,107,0.08)] border-[rgba(255,107,107,0.20)]'
              : 'bg-[rgba(255,203,107,0.08)] border-[rgba(255,203,107,0.20)]'
          }`}>
            <div className="flex items-center gap-2 font-semibold text-[var(--color-text)]">
              {payment.status === 'aprovado' && <CheckCircle2 size={16} className="text-[#2A8B7A]" />}
              {payment.status === 'falhou' && <Ban size={16} className="text-[#C94A4A]" />}
              {payment.status === 'pendente' && <Clock size={16} className="text-[#B8860B]" />}
              <span className="capitalize">{payment.status}</span>
            </div>
            {payment.status_detail && (
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                {STATUS_DETAIL_PT[payment.status_detail] ?? payment.status_detail}
              </p>
            )}
          </div>

          {/* Grid Financeiro */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[var(--glass-bg-low)] p-3 rounded-lg">
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] mb-1">Valor da transação</p>
              <p className="text-lg font-bold text-[var(--color-text)]">
                R$ {Number(payment.transaction_amount ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-[var(--glass-bg-low)] p-3 rounded-lg">
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] mb-1">Valor líquido</p>
              <p className="text-lg font-bold text-[#2A8B7A]">
                R$ {Number(payment.net_received_amount ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-[var(--glass-bg-low)] p-3 rounded-lg">
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] mb-1">Taxas MP</p>
              <p className="text-sm font-medium text-[#C94A4A]">
                {feeAmount !== null
                  ? `- R$ ${feeAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                  : '—'}
              </p>
              {payment.installments && payment.installments > 1 && (
                <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                  {payment.installments}x de R$ {Number(payment.installment_amount ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              )}
            </div>
            <div className="bg-[var(--glass-bg-low)] p-3 rounded-lg">
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] mb-1">Liberação</p>
              <p className="text-sm font-medium text-[var(--color-text)]">
                {payment.money_release_status === 'released' && '✅ Liberado'}
                {payment.money_release_status === 'pending' && '⏳ Pendente'}
                {payment.money_release_status === 'blocked' && '🔒 Bloqueado'}
                {!payment.money_release_status && '—'}
              </p>
              {payment.money_release_date && (
                <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                  {new Date(payment.money_release_date).toLocaleDateString('pt-BR')}
                </p>
              )}
            </div>
          </div>

          {/* Comprador */}
          {(payment.payer_name || payment.payer_email || payment.payer_document) && (
            <div className="border border-[var(--ori-border)] rounded-lg p-4">
              <h4 className="font-semibold text-sm text-[var(--color-text)] mb-3 flex items-center gap-2">
                <Mail size={14} /> Comprador
              </h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {payment.payer_name && (
                  <div>
                    <p className="text-[var(--color-text-muted)] text-xs">Nome</p>
                    <p className="text-[var(--color-text)]">{payment.payer_name}</p>
                  </div>
                )}
                {payment.payer_email && (
                  <div>
                    <p className="text-[var(--color-text-muted)] text-xs">Email</p>
                    <p className="text-[var(--color-text)] truncate">{payment.payer_email}</p>
                  </div>
                )}
                {payment.payer_document && (
                  <div>
                    <p className="text-[var(--color-text-muted)] text-xs">Documento</p>
                    <p className="text-[var(--color-text)]">{payment.payer_document}</p>
                  </div>
                )}
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs">Método</p>
                  <p className="text-[var(--color-text)] capitalize">{payment.payment_method_id ?? '—'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Presente */}
          {payment.presente && (
            <div className="border border-[var(--ori-border)] rounded-lg p-4">
              <h4 className="font-semibold text-sm text-[var(--color-text)] mb-3 flex items-center gap-2">
                <FileText size={14} /> Presente
              </h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs">Criador → Destinatário</p>
                  <p className="text-[var(--color-text)]">{payment.presente.nome_criador} → {payment.presente.nome_destinatario}</p>
                </div>
                <div>
                  <p className="text-[var(--color-text-muted)] text-xs">Status</p>
                  <AdminBadge variant={payment.presente.status_ativo ? 'active' : 'inactive'}>
                    {payment.presente.status_ativo ? 'Ativo' : 'Inativo'}
                  </AdminBadge>
                </div>
              </div>
            </div>
          )}

          {/* PIX */}
          {isPix && payment.qr_code && (
            <div className="border border-[var(--ori-border)] rounded-lg p-4">
              <h4 className="font-semibold text-sm text-[var(--color-text)] mb-3 flex items-center gap-2">
                <QrCode size={14} /> PIX — Copia e Cola
              </h4>
              <code className="block bg-[var(--glass-bg-low)] p-3 rounded-lg text-[10px] break-all text-[var(--color-text)]">
                {payment.qr_code}
              </code>
              {payment.ticket_url && (
                <a
                  href={payment.ticket_url}
                  target="_blank"
                  rel="noopener"
                  className="text-[var(--ori-rose-primary)] hover:underline text-sm mt-2 block"
                >
                  Ver comprovante no Mercado Pago →
                </a>
              )}
            </div>
          )}

          {/* Timeline */}
          <div className="border border-[var(--ori-border)] rounded-lg p-4">
            <h4 className="font-semibold text-sm text-[var(--color-text)] mb-3">Timeline</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Criado</span>
                <span className="text-[var(--color-text)]">{new Date(payment.date_created).toLocaleString('pt-BR')}</span>
              </div>
              {payment.date_approved && (
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">Aprovado</span>
                  <span className="text-[var(--color-text)]">{new Date(payment.date_approved).toLocaleString('pt-BR')}</span>
                </div>
              )}
              {payment.money_release_date && (
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">Dinheiro liberado</span>
                  <span className="text-[var(--color-text)]">{new Date(payment.money_release_date).toLocaleString('pt-BR')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Ações rápidas */}
          <div className="flex gap-2 pt-2">
            <AdminButton
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(payment, null, 2))
              }}
            >
              <Download size={14} className="mr-1" />
              Copiar JSON
            </AdminButton>
            {onSync && (
              <AdminButton
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={handleSync}
                disabled={syncing}
              >
                <RefreshCw size={14} className={`mr-1 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Sincronizando...' : 'Sincronizar MP'}
              </AdminButton>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
