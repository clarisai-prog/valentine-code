'use client'

import { Users, UserPlus, DollarSign, Activity, ArrowUp, ArrowDown } from 'lucide-react'
import { AdminCard } from './ui/AdminCard'

interface Props {
  stats: {
    totalUsers: number
    newToday: number
    active7d: number
    payingUsers: number
    totalRevenue: number
    newThisWeek: number
    newTodayDelta: number
    active7dDelta: number
  }
}

/** Linha de variação vs. período anterior (verde se positivo, vermelho se negativo). */
function Delta({ value, suffix }: { value: number; suffix: string }) {
  if (value === 0) {
    return (
      <span className="text-[10px] text-[var(--color-text-muted)] mt-1 block">
        sem variação {suffix}
      </span>
    )
  }
  const up = value > 0
  const Icon = up ? ArrowUp : ArrowDown
  return (
    <span
      className={`text-[10px] mt-1 flex items-center gap-0.5 ${
        up ? 'text-[#2A8B7A]' : 'text-[#C94A4A]'
      }`}
    >
      <Icon size={10} />
      {up ? '+' : ''}{value} {suffix}
    </span>
  )
}

export default function UserStatsCards({ stats }: Props) {

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
      <AdminCard
        label="Total de usuários"
        value={String(stats.totalUsers)}
        icon={Users}
        className="border-l-2 border-l-[#8B7CB3]"
      >
        <span className="text-[10px] text-[#2A8B7A] mt-1 block">
          +{stats.newThisWeek} esta semana
        </span>
      </AdminCard>
      <AdminCard
        label="Novos hoje"
        value={String(stats.newToday)}
        icon={UserPlus}
        className="border-l-2 border-l-[#2A8B7A]"
      >
        <Delta value={stats.newTodayDelta} suffix="vs ontem" />
      </AdminCard>
      <AdminCard
        label="Usuários pagantes"
        value={String(stats.payingUsers)}
        icon={DollarSign}
        className="border-l-2 border-l-[#B8860B]"
      >
        <span className="text-[10px] text-[var(--color-text-muted)] mt-1 block">
          Receita: R$ {stats.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </span>
      </AdminCard>
      <AdminCard
        label="Ativos (7 dias)"
        value={String(stats.active7d)}
        icon={Activity}
        className="border-l-2 border-l-[#D18A9E]"
      >
        <Delta value={stats.active7dDelta} suffix="vs 7d anteriores" />
      </AdminCard>
    </div>
  )
}
