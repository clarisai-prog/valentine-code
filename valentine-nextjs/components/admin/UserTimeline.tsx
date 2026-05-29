'use client'

import { useMemo } from 'react'
import { UserPlus, LogIn, Gift, CreditCard, CheckCircle } from 'lucide-react'

interface TimelineEvent {
  date: string
  label: string
  description: string
  type: 'signup' | 'login' | 'gift' | 'payment' | 'release'
}

interface Props {
  createdAt: string
  updatedAt: string | null
  presentes: Array<{ created_at: string; nome_criador: string; nome_destinatario: string; status_ativo: boolean }>
  pagamentos: Array<{ created_at: string; status: string; valor: number; status_detail: string | null }>
}

export default function UserTimeline({ createdAt, updatedAt, presentes, pagamentos }: Props) {
  const events = useMemo(() => {
    const items: TimelineEvent[] = []

    items.push({
      date: createdAt,
      label: 'Cadastro',
      description: 'Usuário criou a conta',
      type: 'signup',
    })

    if (updatedAt && updatedAt !== createdAt) {
      items.push({
        date: updatedAt,
        label: 'Login',
        description: 'Última atividade na conta',
        type: 'login',
      })
    }

    for (const p of presentes) {
      items.push({
        date: p.created_at,
        label: 'Presente criado',
        description: `${p.nome_criador} → ${p.nome_destinatario}`,
        type: 'gift',
      })
    }

    for (const p of pagamentos) {
      items.push({
        date: p.created_at,
        label: p.status === 'aprovado' ? 'Pagamento aprovado' : 'Pagamento',
        description: `R$ ${Number(p.valor).toFixed(2)} — ${p.status_detail ?? p.status}`,
        type: p.status === 'aprovado' ? 'payment' : 'release',
      })
    }

    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [createdAt, updatedAt, presentes, pagamentos])

  const iconMap = {
    signup: UserPlus,
    login: LogIn,
    gift: Gift,
    payment: CreditCard,
    release: CheckCircle,
  }

  const colorMap = {
    signup: '#8B7CB3',
    login: '#5C8BD1',
    gift: '#D18A9E',
    payment: '#2A8B7A',
    release: '#B8860B',
  }

  if (events.length === 0) return null

  return (
    <div className="relative pl-4">
      <div className="absolute left-[11px] top-2 bottom-2 w-px bg-[var(--ori-border)]" />
      <div className="flex flex-col gap-3">
        {events.map((e, i) => {
          const Icon = iconMap[e.type]
          return (
            <div key={`${e.type}-${e.date}-${i}`} className="flex items-start gap-3 relative">
              <div
                className="w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0 z-10"
                style={{ backgroundColor: colorMap[e.type], color: 'white' }}
              >
                <Icon size={12} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[var(--color-text)] text-sm font-medium">{e.label}</p>
                  <span className="text-[var(--color-text-muted)] text-[10px]">
                    {new Date(e.date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[var(--color-text-variant)] text-xs">{e.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
