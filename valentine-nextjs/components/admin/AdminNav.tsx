'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/admin', label: 'Dashboard', icon: '📊', exact: true },
  { href: '/admin/usuarios', label: 'Usuários', icon: '👤' },
  { href: '/admin/projetos', label: 'Projetos', icon: '💝' },
  { href: '/admin/pagamentos', label: 'Pagamentos', icon: '💳' },
  { href: '/admin/configuracoes', label: 'Config', icon: '⚙️' },
  { href: '/admin/simular', label: 'Simular', icon: '🎭' },
]

export default function AdminNav() {
  const path = usePathname()

  return (
    <nav className="w-52 shrink-0 bg-gray-950 border-r border-white/10 flex flex-col p-3 gap-0.5 min-h-screen">
      <div className="px-3 py-4 mb-1">
        <p className="text-white font-semibold text-sm">Valentine</p>
        <p className="text-white/30 text-xs uppercase tracking-widest mt-0.5">admin</p>
      </div>

      {links.map((l) => {
        const active = l.exact ? path === l.href : path === l.href || path.startsWith(l.href + '/')
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors
              ${active
                ? 'bg-white/10 text-white'
                : 'text-white/40 hover:text-white/80 hover:bg-white/5'
              }`}
          >
            <span className="text-base">{l.icon}</span>
            <span>{l.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
