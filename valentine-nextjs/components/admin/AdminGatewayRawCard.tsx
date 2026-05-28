'use client'

interface Props {
  gatewayRaw: unknown
}

const STATUS_TRANSLATIONS: Record<string, string> = {
  approved: 'Aprovado',
  pending: 'Pendente',
  in_process: 'Em processamento',
  in_review: 'Em revisão',
  processing: 'Processando',
  action_required: 'Ação necessária',
  created: 'Criado',
  rejected: 'Rejeitado',
  cancelled: 'Cancelado',
  refunded: 'Reembolsado',
  charged_back: 'Chargeback',
  expired: 'Expirado',
  failed: 'Falhou',
  authorized: 'Autorizado',
  processed: 'Processado',
  accredited: 'Acreditado',
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  pix: 'PIX',
  credit_card: 'Cartão de crédito',
  debit_card: 'Cartão de débito',
  prepaid_card: 'Cartão pré-pago',
  bank_transfer: 'Transferência bancária',
}

function safeGet(obj: unknown, path: string[]): unknown {
  let current = obj
  for (const key of path) {
    if (current == null || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

function formatDate(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    const d = new Date(value)
    return d.toLocaleString('pt-BR')
  } catch {
    return null
  }
}

function formatMoney(value: unknown): string | null {
  if (typeof value === 'number') return `R$ ${value.toFixed(2)}`
  if (typeof value === 'string') {
    const n = Number(value)
    if (!isNaN(n)) return `R$ ${n.toFixed(2)}`
  }
  return null
}

export default function AdminGatewayRawCard({ gatewayRaw }: Props) {
  const raw = gatewayRaw as Record<string, unknown> | null | undefined

  if (!raw || Object.keys(raw).length === 0) {
    return (
      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <p className="text-white/30 text-sm">Sem dados do gateway disponíveis.</p>
      </div>
    )
  }

  const orderStatus = safeGet(raw, ['status']) as string | undefined
  const paymentStatus = safeGet(raw, ['transactions', 'payments', '0', 'status']) as string | undefined
  const status = paymentStatus || orderStatus || 'desconhecido'
  const statusLabel = STATUS_TRANSLATIONS[status] || status
  const statusColor =
    ['approved', 'authorized', 'processed', 'accredited'].includes(status)
      ? 'text-green-400'
      : ['rejected', 'cancelled', 'refunded', 'charged_back', 'failed', 'expired'].includes(status)
        ? 'text-red-400'
        : 'text-yellow-400'

  const paymentMethod = safeGet(raw, ['transactions', 'payments', '0', 'payment_method', 'id']) as string | undefined
  const paymentMethodLabel = PAYMENT_METHOD_LABELS[paymentMethod || ''] || paymentMethod || '—'

  const orderId = (safeGet(raw, ['id']) as string) || '—'
  const paymentId = (safeGet(raw, ['transactions', 'payments', '0', 'id']) as string) || '—'

  const totalAmount = formatMoney(safeGet(raw, ['total_amount'])) || '—'
  const dateCreated = formatDate(safeGet(raw, ['date_created'])) || '—'
  const dateApproved = formatDate(safeGet(raw, ['date_approved'])) || '—'

  const statusDetail = (safeGet(raw, ['status_detail']) as string) ||
    (safeGet(raw, ['transactions', 'payments', '0', 'status_detail']) as string) || ''

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Status */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Status no Gateway</p>
        <p className={`text-lg font-semibold ${statusColor}`}>{statusLabel}</p>
        {statusDetail && (
          <p className="text-white/40 text-xs mt-1">{statusDetail}</p>
        )}
      </div>

      {/* Valor */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Valor</p>
        <p className="text-lg font-semibold text-white">{totalAmount}</p>
      </div>

      {/* Método */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Método de pagamento</p>
        <p className="text-lg font-semibold text-white">{paymentMethodLabel}</p>
      </div>

      {/* IDs */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <p className="text-white/30 text-xs uppercase tracking-wider mb-1">IDs</p>
        <div className="space-y-1">
          <p className="text-sm text-white/60">
            <span className="text-white/30">Order:</span>{' '}
            <span className="font-mono text-white/80">{orderId}</span>
          </p>
          <p className="text-sm text-white/60">
            <span className="text-white/30">Payment:</span>{' '}
            <span className="font-mono text-white/80">{paymentId}</span>
          </p>
        </div>
      </div>

      {/* Datas */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5">
        <p className="text-white/30 text-xs uppercase tracking-wider mb-1">Datas</p>
        <div className="space-y-1">
          <p className="text-sm text-white/60">
            <span className="text-white/30">Criado:</span> {dateCreated}
          </p>
          <p className="text-sm text-white/60">
            <span className="text-white/30">Aprovado:</span> {dateApproved}
          </p>
        </div>
      </div>

      {/* Raw JSON collapsible */}
      <div className="col-span-1 md:col-span-2 bg-white/5 border border-white/10 rounded-xl p-5">
        <details>
          <summary className="text-white/30 text-xs uppercase tracking-wider cursor-pointer select-none">
            Gateway Response (raw JSON)
          </summary>
          <pre className="mt-3 text-xs text-white/50 font-mono whitespace-pre-wrap overflow-auto max-h-96">
            {JSON.stringify(raw, null, 2)}
          </pre>
        </details>
      </div>
    </div>
  )
}
