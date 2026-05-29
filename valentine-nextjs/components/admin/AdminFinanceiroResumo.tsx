'use client'

import { useMemo, useState } from 'react'
import { DollarSign, TrendingUp, QrCode, CreditCard, AlertTriangle } from 'lucide-react'
import { AdminCard } from './ui/AdminCard'

interface PaymentRecord {
  status: string
  transaction_amount: number | null
  net_received_amount: number | null
  payment_method_id: string | null
  date_created: string
  date_approved: string | null
  money_release_status: string | null
  live_mode: boolean | null
}

interface AdminFinanceiroResumoProps {
  payments: PaymentRecord[]
}

const PERIOD_DAYS: Record<string, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  all: 99999,
}

export default function AdminFinanceiroResumo({ payments }: AdminFinanceiroResumoProps) {
  const [period, setPeriod] = useState<string>('30d')

  const stats = useMemo(() => {
    const days = PERIOD_DAYS[period] ?? 30
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

    const filtered = payments.filter((p) => new Date(p.date_created) >= cutoff)

    const approved = filtered.filter((p) => p.status === 'aprovado')
    const pixApproved = approved.filter((p) => p.payment_method_id === 'pix')
    const cardApproved = approved.filter((p) => p.payment_method_id && p.payment_method_id !== 'pix')

    const totalRevenue = approved.reduce((sum, p) => sum + (Number(p.transaction_amount) || 0), 0)
    const netRevenue = approved.reduce((sum, p) => sum + (Number(p.net_received_amount) || 0), 0)
    const totalFees = totalRevenue - netRevenue
    const pendingRelease = approved
      .filter((p) => p.money_release_status === 'pending')
      .reduce((sum, p) => sum + (Number(p.net_received_amount) || 0), 0)

    const pixRevenue = pixApproved.reduce((sum, p) => sum + (Number(p.transaction_amount) || 0), 0)
    const cardRevenue = cardApproved.reduce((sum, p) => sum + (Number(p.transaction_amount) || 0), 0)

    return {
      totalTransactions: filtered.length,
      approvedCount: approved.length,
      totalRevenue,
      netRevenue,
      totalFees,
      feePercentage: totalRevenue > 0 ? (totalFees / totalRevenue) * 100 : 0,
      pendingRelease,
      pixRevenue,
      cardRevenue,
      conversionRate: filtered.length > 0 ? (approved.length / filtered.length) * 100 : 0,
      pixPercentage: totalRevenue > 0 ? (pixRevenue / totalRevenue) * 100 : 0,
    }
  }, [payments, period])

  const periodOptions = [
    { key: '7d', label: '7 dias' },
    { key: '30d', label: '30 dias' },
    { key: '90d', label: '90 dias' },
    { key: 'all', label: 'Tudo' },
  ]

  return (
    <div>
      {/* Filtro de período */}
      <div className="flex gap-1 mb-4">
        {periodOptions.map((opt) => {
          const active = period === opt.key
          return (
            <button
              key={opt.key}
              onClick={() => setPeriod(opt.key)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                active
                  ? 'bg-[var(--glass-bg-mid)] text-[var(--color-text)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)]'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminCard
          label="Receita Líquida"
          value={`R$ ${stats.netRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          className="border-l-2 border-l-[#2A8B7A]"
        >
          <span className="text-[10px] text-[var(--color-text-muted)] mt-1 block">
            Taxa MP: {stats.feePercentage.toFixed(1)}%
          </span>
        </AdminCard>

        <AdminCard
          label="Taxa de Conversão"
          value={`${stats.conversionRate.toFixed(1)}%`}
          icon={TrendingUp}
          className="border-l-2 border-l-[#7A6BA8]"
        >
          <span className="text-[10px] text-[var(--color-text-muted)] mt-1 block">
            {stats.approvedCount} aprovados / {stats.totalTransactions} total
          </span>
        </AdminCard>

        <AdminCard
          label="PIX vs Cartão"
          value={
            <div className="flex items-center gap-2">
              <QrCode size={14} className="text-[#7A6BA8]" />
              <span className="text-sm">
                {stats.pixPercentage.toFixed(0)}% PIX
              </span>
            </div>
          }
          icon={CreditCard}
          className="border-l-2 border-l-[#B8860B]"
        >
          <div className="mt-2">
            <div className="w-full bg-[var(--color-surface)] rounded-full h-1.5">
              <div
                className="bg-[#7A6BA8] h-1.5 rounded-full transition-all"
                style={{ width: `${stats.pixPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-[var(--color-text-muted)] mt-1">
              <span>PIX R$ {stats.pixRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              <span>Cartão R$ {stats.cardRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </AdminCard>

        <AdminCard
          label="A Liberar"
          value={`R$ ${stats.pendingRelease.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={AlertTriangle}
          className="border-l-2 border-l-[#D4A04A]"
        >
          <span className="text-[10px] text-[var(--color-text-muted)] mt-1 block">
            Dinheiro ainda não caiu na conta MP
          </span>
        </AdminCard>
      </div>
    </div>
  )
}
