'use client'

interface Props {
  status: 'pendente' | 'aprovado' | 'falhou' | 'cancelado' | 'reembolsado' | 'desativado' | string
}

const STYLES: Record<string, string> = {
  pendente: 'bg-yellow-500/20 text-yellow-300',
  aprovado: 'bg-green-500/20 text-green-300',
  falhou: 'bg-red-500/20 text-red-300',
  cancelado: 'bg-gray-500/20 text-gray-300',
  reembolsado: 'bg-purple-500/20 text-purple-300',
  desativado: 'bg-orange-500/20 text-orange-300',
}

const LABELS: Record<string, string> = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  falhou: 'Falhou',
  cancelado: 'Cancelado',
  reembolsado: 'Reembolsado',
  desativado: 'Desativado',
}

export default function AdminPagamentoStatusBadge({ status }: Props) {
  const style = STYLES[status] ?? 'bg-white/10 text-white/40'
  const label = LABELS[status] ?? status

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${style}`}
      aria-label={`Status: ${label}`}
    >
      {label}
    </span>
  )
}
