'use client'

import { useMemo } from 'react'
import { Users, UserPlus, DollarSign, Activity } from 'lucide-react'
import { AdminCard } from './ui/AdminCard'

interface UserRecord {
  created_at: string
  updated_at: string | null
  revenue: number
  presentes_paid_count: number
}

interface Props {
  users: UserRecord[]
}

export default function UserStatsCards({ users }: Props) {
  const stats = useMemo(() => {
    const total = users.length

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const newToday = users.filter((u) => new Date(u.created_at) >= today).length

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const active7d = users.filter((u) => u.updated_at && new Date(u.updated_at) >= sevenDaysAgo).length

    const payingUsers = users.filter((u) => u.revenue > 0).length
    const totalRevenue = users.reduce((sum, u) => sum + u.revenue, 0)

    return { total, newToday, active7d, payingUsers, totalRevenue }
  }, [users])

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
      <AdminCard
        label="Total de usuários"
        value={String(stats.total)}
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
