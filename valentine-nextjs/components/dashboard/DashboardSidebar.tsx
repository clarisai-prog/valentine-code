'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'

const LANDING_URL = 'https://www.espacoamori.com'

interface Props {
  activeTab: 'projetos' | 'conta'
  setActiveTab: (tab: 'projetos' | 'conta') => void
}

export default function DashboardSidebar({ activeTab, setActiveTab }: Props) {
  const { logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await logout()
    window.location.href = LANDING_URL
  }

  const SidebarContent = () => (
    <nav className="flex flex-col h-full" aria-label="Menu principal">
      {/* Logo */}
      <div className="px-6 pt-6 pb-5 border-b" style={{ borderColor: 'var(--wiz-border)' }}>
        <a
          href={LANDING_URL}
          className="flex items-center gap-1.5 font-display font-semibold text-lg tracking-tight"
          style={{ color: 'var(--wiz-text)' }}
          onClick={() => setMobileOpen(false)}
        >
          Espaço
          <span style={{ color: 'var(--wiz-rose)' }}>AmOri</span>
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-2 h-2 -mt-3" style={{ color: 'var(--wiz-gold, #D4A853)' }}>
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
          </svg>
        </a>
      </div>

      {/* CTA */}
      <div className="px-4 pt-5 pb-4">
        <Link
          href="/criar"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm text-white transition hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--wiz-rose)',
            boxShadow: '0 4px 16px rgba(201,122,142,0.35)',
          }}
        >
          ✨ Nova Experiência
        </Link>
      </div>

      {/* Nav links */}
      <div className="px-3 flex flex-col gap-1 flex-1">
        <NavItem
          icon="💌"
          label="Projetos"
          active={activeTab === 'projetos'}
          onClick={() => { setActiveTab('projetos'); setMobileOpen(false) }}
        />
        <NavItem
          icon="🖼️"
          label="Galeria de fotos"
          active={false}
          onClick={() => setMobileOpen(false)}
          disabled
        />
      </div>

      {/* Footer */}
      <div className="px-3 pb-6 flex flex-col gap-1 border-t pt-4" style={{ borderColor: 'var(--wiz-border)' }}>
        <NavItem
          icon="⚙️"
          label="Minha Conta"
          active={activeTab === 'conta'}
          onClick={() => { setActiveTab('conta' as const); setMobileOpen(false) }}
        />
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition hover:opacity-80 text-left"
          style={{ color: 'var(--wiz-muted)' }}
        >
          <span className="text-base">🚪</span>
          Sair
        </button>
      </div>
    </nav>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 flex-col z-40"
        style={{
          backgroundColor: 'var(--wiz-card)',
          borderRight: '1px solid var(--wiz-border)',
        }}
        aria-label="Navegação lateral"
      >
        <SidebarContent />
      </aside>

      {/* Mobile: top bar */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4"
        style={{
          backgroundColor: 'var(--wiz-card)',
          borderBottom: '1px solid var(--wiz-border)',
        }}
      >
        <a
          href={LANDING_URL}
          className="flex items-center gap-1 font-display font-semibold text-base tracking-tight"
          style={{ color: 'var(--wiz-text)' }}
        >
          Espaço<span style={{ color: 'var(--wiz-rose)' }}>AmOri</span>
        </a>
        <div className="flex items-center gap-2">
          <Link
            href="/criar"
            className="text-xs px-3 py-1.5 rounded-full font-semibold text-white"
            style={{ backgroundColor: 'var(--wiz-rose)' }}
          >
            + Nova
          </Link>
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
            className="p-2 rounded-xl transition hover:opacity-80"
            style={{ color: 'var(--wiz-text)' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 z-50 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="md:hidden fixed left-0 top-0 bottom-0 w-72 z-50 flex flex-col"
            style={{
              backgroundColor: 'var(--wiz-card)',
              borderRight: '1px solid var(--wiz-border)',
            }}
          >
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Fechar menu"
              className="absolute top-4 right-4 p-2 rounded-xl"
              style={{ color: 'var(--wiz-muted)' }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  )
}

function NavItem({
  icon,
  label,
  active,
  onClick,
  disabled,
}: {
  icon: string
  label: string
  active: boolean
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition text-left"
      style={{
        backgroundColor: active ? 'var(--wiz-rose-light)' : 'transparent',
        color: active ? 'var(--wiz-rose-dark)' : disabled ? 'var(--wiz-border)' : 'var(--wiz-text)',
        fontWeight: active ? 600 : 400,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      <span className="text-base">{icon}</span>
      {label}
      {disabled && (
        <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}>
          Em breve
        </span>
      )}
    </button>
  )
}
