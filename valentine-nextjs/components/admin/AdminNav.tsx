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
  ChevronDown,
  Receipt,
  Bell,
  HelpCircle,
  Sparkles,
} from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  exact?: boolean
  children?: Array<{ href: string; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }>
}

const links: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/usuarios', label: 'Usuários', icon: Users },
  { href: '/admin/projetos', label: 'Projetos', icon: Heart },
  {
    href: '/admin/pagamentos',
    label: 'Pagamentos',
    icon: CreditCard,
    children: [
      { href: '/admin/pagamentos', label: 'One-time', icon: Receipt },
      { href: '/admin/pagamentos/webhooks', label: 'Webhooks', icon: Bell },
      { href: '/admin/pagamentos/solicitacoes', label: 'Solicitações', icon: HelpCircle },
    ],
  },
  { href: '/admin/mapa-estrelas', label: 'Mapa Estrelas', icon: Sparkles },
  { href: '/admin/configuracoes', label: 'Config', icon: Settings },
]

function isParentActive(parentHref: string, path: string): boolean {
  return path === parentHref || path.startsWith(parentHref + '/')
}

function AdminLogo() {
  // Altere o src abaixo para o caminho da logo oficial da marca
  // Exemplos: '/images/logo-admin.svg', '/logo-horizontal.png'
  const LOGO_SRC = '' // ← preencha quando tiver a imagem

  return (
    <div className="flex items-center gap-2">
      {LOGO_SRC ? (
        // eslint-disable-next-line @next/next/no-img-element -- logo do painel admin (SVG/URL de env); next/image desnecessário
        <img
          src={LOGO_SRC}
          alt="Espaço AmOri"
          className="h-6 w-auto object-contain"
          onError={(e) => {
            // Se a imagem falhar, mostra fallback
            const target = e.currentTarget
            target.style.display = 'none'
          }}
        />
      ) : (
        <span className="text-[var(--ori-rose-primary)] text-lg">🌸</span>
      )}
      <div>
        <p className="text-[var(--color-text)] font-semibold text-sm leading-tight">
          Espaço AmOri
        </p>
        <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-widest leading-tight">
          admin
        </p>
      </div>
    </div>
  )
}

function NavLinks({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const [openParent, setOpenParent] = useState<string | null>(
    links.find((l) => l.children && isParentActive(l.href, path))?.href ?? null
  )

  return (
    <>
      {links.map((l) => {
        const Icon = l.icon
        const active = l.exact
          ? path === l.href
          : path === l.href || path.startsWith(l.href + '/')
        const hasChildren = !!l.children
        const expanded = openParent === l.href

        return (
          <div key={l.href}>
            {hasChildren ? (
              <>
                <button
                  onClick={() => setOpenParent(expanded ? null : l.href)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                    active
                      ? 'bg-[var(--glass-bg-mid)] text-[var(--color-text)] border-l-2 border-[var(--ori-rose-primary)]'
                      : 'text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} className={active ? 'text-[var(--ori-rose-primary)]' : ''} />
                    <span>{l.label}</span>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`text-[var(--color-text-muted)] transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="pl-8 pr-2 py-0.5 flex flex-col gap-0.5 mt-0.5">
                        {l.children!.map((c) => {
                          const ChildIcon = c.icon
                          const childActive = path === c.href
                          return (
                            <Link
                              key={c.href}
                              href={c.href}
                              onClick={onNavigate}
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs transition-all duration-200 ${
                                childActive
                                  ? 'bg-[var(--glass-bg-low)] text-[var(--color-text)] font-medium'
                                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-low)]'
                              }`}
                            >
                              <ChildIcon size={13} className={childActive ? 'text-[var(--ori-rose-primary)]' : ''} />
                              <span>{c.label}</span>
                            </Link>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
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
            )}
          </div>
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
          <AdminLogo />
        </div>
        <NavLinks path={path} />
      </nav>

      {/* Mobile header + drawer */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[var(--color-surface-dim)]/90 backdrop-blur-md border-b border-[var(--ori-border)] px-4 py-3 flex items-center justify-between">
        <AdminLogo />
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
                <AdminLogo />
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
