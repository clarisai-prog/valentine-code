'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Menu, X, Heart } from 'lucide-react'

const LANDING_URL = process.env.NEXT_PUBLIC_LANDING_URL || 'https://espacoamori.com'

export default function NavBar() {
  const { authenticated, loading, logout } = useAuth()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await logout()
    window.location.href = LANDING_URL
  }

  const isExperience = pathname?.startsWith('/p/')
  const isWizard = pathname?.startsWith('/criar')
  const isAuth = pathname?.startsWith('/auth')
  if (isExperience || isWizard || isAuth || pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin')) return null

  const navLinks = [
    { label: 'Como funciona', href: `${LANDING_URL}#como-funciona` },
    { label: 'Universos', href: `${LANDING_URL}#universos` },
    { label: 'Inspirações', href: `${LANDING_URL}#inspiracoes` },
    { label: 'Preços', href: `${LANDING_URL}#precos` },
  ]

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-nav h-16 flex items-center justify-between px-6 md:px-12 backdrop-blur-glass bg-glass-mid border-b border-glass-border"
      aria-label="Navegação principal"
    >
      <a href={LANDING_URL} className="flex items-center gap-1 font-display text-xl md:text-2xl font-semibold text-on-surface tracking-tight">
        Espaço AmOri
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 text-accent -mt-3">
          <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
        </svg>
      </a>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-8">
        {navLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="font-body text-sm text-on-surface/80 hover:text-primary transition-colors duration-200"
          >
            {link.label}
          </a>
        ))}
      </div>

      <div className="hidden md:flex items-center gap-3">
        {loading ? (
          <span className="block h-6 w-24 bg-white/5 rounded animate-pulse" aria-hidden />
        ) : authenticated ? (
          <>
            <Link
              href="/dashboard"
              className="text-white/50 hover:text-white text-sm transition"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="text-white/40 hover:text-white text-sm transition"
            >
              Sair
            </button>
          </>
        ) : (
          <>
            <Link
              href="/auth"
              className="font-body text-sm text-on-surface/80 hover:text-on-surface px-4 py-2 rounded-full border border-glass-border transition-colors duration-200"
            >
              Entrar
            </Link>
            <Link
              href="/criar"
              className="inline-flex items-center gap-1.5 bg-primary text-on-primary font-body text-sm font-medium px-5 py-2 rounded-full shadow-cta hover:-translate-y-0.5 transition-all duration-200"
            >
              Criar presente
              <Heart className="w-3.5 h-3.5 fill-current" />
            </Link>
          </>
        )}
      </div>

      {/* Mobile hamburger */}
      <button
        className="md:hidden text-on-surface"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 z-nav bg-surface/95 backdrop-blur-glass border-b border-glass-border p-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="font-body text-sm text-on-surface/80 hover:text-primary transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="border-t border-glass-border pt-4 flex flex-col gap-3">
            {!authenticated && (
              <>
                <Link href="/auth" className="font-body text-sm text-center text-on-surface/80 py-2">Entrar</Link>
                <Link
                  href="/criar"
                  className="inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary font-body text-sm font-medium px-5 py-2.5 rounded-full shadow-cta"
                >
                  Criar presente
                  <Heart className="w-3.5 h-3.5 fill-current" />
                </Link>
              </>
            )}
            {authenticated && (
              <>
                <Link href="/dashboard" className="font-body text-sm text-on-surface/80">Dashboard</Link>
                <button onClick={handleLogout} className="font-body text-sm text-on-surface/60">Sair</button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
