'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Heart,
  CreditCard,
  Settings,
} from 'lucide-react'

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/usuarios', label: 'Usuários', icon: Users },
  { href: '/admin/projetos', label: 'Projetos', icon: Heart },
  { href: '/admin/pagamentos', label: 'Pagamentos', icon: CreditCard },
  { href: '/admin/configuracoes', label: 'Config', icon: Settings },
]

export default function AdminNav() {
  const path = usePathname()

  return (
    <nav className="w-52 shrink-0 bg-[var(--color-surface-dim)] border-r border-[var(--ori-border)] flex flex-col p-3 gap-0.5 min-h-screen">
      <div className="px-3 py-4 mb-1">
        <p className="text-[var(--color-text)] font-semibold text-sm flex items-center gap-1.5">
          <span className="text-[var(--ori-rose-primary)]">🌸</span> Espaço AmOri
        </p>
        <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-widest mt-0.5">
          admin
        </p>
      </div>

      {links.map((l) => {
        const Icon = l.icon
        const active = l.exact
          ? path === l.href
          : path === l.href || path.startsWith(l.href + '/')
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
              active
                ? 'bg-[var(--glass-bg-mid)] text-[var(--color-text)] border-l-2 border-[var(--ori-rose-primary)]'
                : 'text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)]'
            }`}
          >
            <Icon size={16} className={active ? 'text-[var(--ori-rose-primary)]' : ''} />
            <span>{l.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
