'use client'

import { Users, UserPlus, DollarSign, Activity } from 'lucide-react'
import { AdminCard } from './ui/AdminCard'

interface Props {
  stats: {
    totalUsers: number
    newToday: number
    active7d: number
    payingUsers: number
    totalRevenue: number
  }
}

export default function UserStatsCards({ stats }: Props) {

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
      <AdminCard
        label="Total de usuários"
        value={String(stats.totalUsers)}
        icon={Users}
        className="border-l-2 border-l-[#8B7CB3]"
      />
      <AdminCard
        label="Novos hoje"
        value={String(stats.newToday)}
        icon={UserPlus}
        className="border-l-2 border-l-[#2A8B7A]"
      />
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
      />
    </div>
  )
}
