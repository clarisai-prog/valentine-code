'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'

const LANDING_URL = 'https://www.espacoamori.com'

export default function DashboardHeader() {
  const { logout } = useAuth()

  async function handleLogout() {
    await logout()
    window.location.href = LANDING_URL
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-4 md:px-8 border-b"
      style={{
        backgroundColor: 'var(--wiz-card, #FFFFFF)',
        borderColor: 'var(--wiz-border, #E8D9CC)',
      }}
      aria-label="Navegação do dashboard"
    >
      {/* Logo */}
      <a
        href={LANDING_URL}
        className="flex items-center gap-1.5 font-display font-semibold text-lg tracking-tight"
        style={{ color: 'var(--wiz-text, #1A0A10)' }}
      >
        Espaço
        <span style={{ color: 'var(--wiz-rose, #C97A8E)' }}>AmOri</span>
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-2 h-2 -mt-3" style={{ color: 'var(--wiz-gold, #D4A853)' }}>
          <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
        </svg>
      </a>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleLogout}
          className="text-xs px-3 py-1.5 rounded-full border transition-all duration-200 hover:opacity-80"
          style={{
            color: 'var(--wiz-muted, #7A7A8A)',
            borderColor: 'var(--wiz-border, #E8D9CC)',
          }}
        >
          Sair
        </button>
        <Link
          href="/criar"
          className="text-xs px-4 py-1.5 rounded-full font-semibold text-white transition hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--wiz-rose, #C97A8E)',
            boxShadow: '0 4px 12px rgba(201,122,142,0.30)',
          }}
        >
          + Nova
        </Link>
      </div>
    </header>
  )
}
