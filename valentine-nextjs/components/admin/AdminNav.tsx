'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  Heart,
  CreditCard,
  Settings,
  Menu,
  X,
} from 'lucide-react'

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/usuarios', label: 'Usuários', icon: Users },
  { href: '/admin/projetos', label: 'Projetos', icon: Heart },
  { href: '/admin/pagamentos', label: 'Pagamentos', icon: CreditCard },
  { href: '/admin/configuracoes', label: 'Config', icon: Settings },
]

function NavLinks({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  return (
    <>
      {links.map((l) => {
        const Icon = l.icon
        const active = l.exact
          ? path === l.href
          : path === l.href || path.startsWith(l.href + '/')
        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={onNavigate}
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
    </>
  )
}

export default function AdminNav() {
  const path = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="hidden md:flex w-52 shrink-0 bg-[var(--color-surface-dim)] border-r border-[var(--ori-border)] flex-col p-3 gap-0.5 min-h-screen">
        <div className="px-3 py-4 mb-1">
          <p className="text-[var(--color-text)] font-semibold text-sm flex items-center gap-1.5">
            <span className="text-[var(--ori-rose-primary)]">🌸</span> Espaço AmOri
          </p>
          <p className="text-[var(--color-text-muted)] text-xs uppercase tracking-widest mt-0.5">
            admin
          </p>
        </div>
        <NavLinks path={path} />
      </nav>

      {/* Mobile header + drawer */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[var(--color-surface-dim)]/90 backdrop-blur-md border-b border-[var(--ori-border)] px-4 py-3 flex items-center justify-between">
        <p className="text-[var(--color-text)] font-semibold text-sm flex items-center gap-1.5">
          <span className="text-[var(--ori-rose-primary)]">🌸</span> Espaço AmOri
        </p>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menu"
          className="p-2 rounded-lg text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors"
        >
          <Menu size={20} />
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/30 z-40 md:hidden backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            {/* Drawer */}
            <motion.nav
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-64 bg-[var(--color-surface-dim)] border-r border-[var(--ori-border)] flex flex-col p-3 gap-0.5 z-50 md:hidden"
            >
              <div className="flex items-center justify-between px-3 py-4 mb-1">
                <p className="text-[var(--color-text)] font-semibold text-sm flex items-center gap-1.5">
                  <span className="text-[var(--ori-rose-primary)]">🌸</span> Espaço AmOri
                </p>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Fechar menu"
                  className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)] transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <NavLinks path={path} onNavigate={() => setMobileOpen(false)} />
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
