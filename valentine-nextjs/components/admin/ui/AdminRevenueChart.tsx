'use client'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface DataPoint {
  date: string
  value: number
}

interface Props {
  data: DataPoint[]
  title?: string
}

export function AdminRevenueChart({ data, title = 'Receita' }: Props) {
  const formatCurrency = (v: number) =>
    `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

  const total = data.reduce((acc, d) => acc + d.value, 0)

  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-[var(--color-text)]">
            {formatCurrency(total)}
          </p>
        </div>
        <span className="text-[var(--color-text-muted)] text-xs">Últimos 30 dias</span>
      </div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D18A9E" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#D18A9E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(91,46,62,0.08)" />
            <XAxis
              dataKey="date"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={{ stroke: 'var(--glass-border)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `R$${v}`}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                fontSize: '13px',
                color: 'var(--color-text)',
              }}
              formatter={(value) => [formatCurrency(Number(value)), 'Receita']}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#D18A9E"
              strokeWidth={2}
              fill="url(#revenueGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
