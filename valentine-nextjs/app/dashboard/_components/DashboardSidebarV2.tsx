'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { User, LogOut, Menu, X } from 'lucide-react'
import TildaIcon from '@/components/ui/TildaIcon'

const LANDING_URL = process.env.NEXT_PUBLIC_LANDING_URL || 'https://espacoamori.com'

interface Props {
  activeTab: 'projetos' | 'conta' | 'galeria'
  setActiveTab: (tab: 'projetos' | 'conta' | 'galeria') => void
}

function SidebarContent({
  activeTab,
  setActiveTab,
  onCloseMobile,
  onLogout,
}: {
  activeTab: 'projetos' | 'conta' | 'galeria'
  setActiveTab: (tab: 'projetos' | 'conta' | 'galeria') => void
  onCloseMobile: () => void
  onLogout: () => void
}) {
  return (
    <nav className="flex flex-col h-full" aria-label="Menu principal">
      {/* ── Logo ── */}
      <div className="px-6 pt-7 pb-6 border-b" style={{ borderColor: 'var(--wiz-border)' }}>
        <a
          href={LANDING_URL}
          className="flex items-center gap-1 font-display font-semibold text-xl tracking-tight"
          style={{ color: 'var(--wiz-text)' }}
          onClick={onCloseMobile}
        >
          Espa<span style={{ color: 'var(--wiz-rose)' }}>o</span>
          Am
          <span style={{ color: 'var(--wiz-rose)' }}>O</span>
          ri
        </a>
      </div>

      {/* ── CTA ── */}
      <div className="px-4 pt-5 pb-2">
        <Link
          href="/criar"
          onClick={onCloseMobile}
          className="group flex items-center justify-center gap-2.5 w-full py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--wiz-rose)',
            boxShadow: '0 4px 16px rgba(201,122,142,0.30)',
          }}
        >
          <span className="transition-transform duration-300 group-hover:scale-110">
            <TildaIcon name="present" size={18} className="text-white" />
          </span>
          Nova Experiência
        </Link>
      </div>

      {/* ── Navegação ── */}
      <div className="px-3 flex flex-col gap-0.5 flex-1 mt-2">
        <p
          className="px-3 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: 'var(--wiz-muted)' }}
        >
          Ateliê
        </p>

        <NavItem
          icon={<TildaIcon name="loveenvelope" size={20} />}
          label="Projetos"
          active={activeTab === 'projetos'}
          onClick={() => { setActiveTab('projetos'); onCloseMobile() }}
        />
        <NavItem
          icon={<TildaIcon name="lovecard" size={20} />}
          label="Galeria"
          active={activeTab === 'galeria'}
          onClick={() => { setActiveTab('galeria'); onCloseMobile() }}
        />
      </div>

      {/* ── Footer ── */}
      <div className="px-3 pb-6 flex flex-col gap-0.5 border-t pt-4" style={{ borderColor: 'var(--wiz-border)' }}>
        <p
          className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: 'var(--wiz-muted)' }}
        >
          Conta
        </p>

        <NavItem
          icon={<User size={18} strokeWidth={1.8} />}
          label="Minha Conta"
          active={activeTab === 'conta'}
          onClick={() => { setActiveTab('conta'); onCloseMobile() }}
        />
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-all duration-200 hover:bg-red-50 text-left group"
          style={{ color: 'var(--wiz-muted)' }}
        >
          <span className="transition-colors duration-200 group-hover:text-red-400">
            <LogOut size={18} strokeWidth={1.8} />
          </span>
          <span className="transition-colors duration-200 group-hover:text-red-500">Sair</span>
        </button>
      </div>
    </nav>
  )
}

export default function DashboardSidebarV2({ activeTab, setActiveTab }: Props) {
  const { logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await logout()
    window.location.href = LANDING_URL
  }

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
        <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} onCloseMobile={() => setMobileOpen(false)} onLogout={handleLogout} />
      </aside>

      {/* Mobile top bar */}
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
          Espa<span style={{ color: 'var(--wiz-rose)' }}>o</span> Am
          <span style={{ color: 'var(--wiz-rose)' }}>O</span> ri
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
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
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
              <X size={20} />
            </button>
            <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} onCloseMobile={() => setMobileOpen(false)} onLogout={handleLogout} />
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
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-all duration-200 text-left ${
        disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-rose-50/50'
      }`}
      style={{
        backgroundColor: active ? 'var(--wiz-rose-light)' : 'transparent',
        color: active ? 'var(--wiz-rose-dark)' : disabled ? 'var(--wiz-border)' : 'var(--wiz-text)',
        fontWeight: active ? 600 : 400,
      }}
    >
      <span className={`transition-colors duration-200 ${active ? '' : 'opacity-70'}`}>
        {icon}
      </span>
      {label}
      {disabled && (
        <span
          className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full"
          style={{ backgroundColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
        >
          Em breve
        </span>
      )}
    </button>
  )
}
