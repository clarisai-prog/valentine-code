'use client'

import { cn } from '@/lib/infra/utils'

interface Props {
  status: 'pendente' | 'aprovado' | 'falhou' | 'cancelado' | 'reembolsado' | 'desativado' | string
}

const STYLES: Record<string, string> = {
  pendente:  'bg-[rgba(212,160,74,0.15)] text-[#B8860B]',
  aprovado:  'bg-[rgba(105,234,203,0.15)] text-[#2A8B7A]',
  falhou:    'bg-[rgba(201,74,74,0.15)] text-[#C94A4A]',
  cancelado: 'bg-[rgba(90,90,110,0.15)] text-[#5A5A6E]',
  reembolsado:'bg-[rgba(122,107,168,0.15)] text-[#7A6BA8]',
  desativado:'bg-[rgba(212,160,74,0.15)] text-[#B8860B]',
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
  const style = STYLES[status] ?? 'bg-[var(--glass-bg-low)] text-[var(--color-text-muted)]'
  const label = LABELS[status] ?? status

  return (
    <span
      className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', style)}
      aria-label={`Status: ${label}`}
    >
      {label}
    </span>
  )
}
