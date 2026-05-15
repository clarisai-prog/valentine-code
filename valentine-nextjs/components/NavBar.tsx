'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

export default function NavBar() {
  const { authenticated, email, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  async function handleLogout() {
    await logout()
    router.push('/')
  }

  // Esconde nav em páginas de visualização pública para não competir com a experiência.
  const isExperience = pathname?.startsWith('/p/')
  if (isExperience) return null

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 bg-black/20 backdrop-blur-md border-b border-white/5"
      aria-label="Navegação principal"
    >
      <Link href="/" className="text-pink-300 font-bold text-lg tracking-tight">
        <span aria-hidden>💌</span> Valentine
      </Link>

      <div className="flex items-center gap-3 min-h-[28px]" aria-live="polite">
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
            <span
              className="text-white/20 text-xs hidden sm:block truncate max-w-[140px]"
              title={email ?? undefined}
            >
              {email}
            </span>
            <button
              onClick={handleLogout}
              className="text-white/40 hover:text-white text-sm transition"
            >
              Sair
            </button>
          </>
        ) : (
          <>
            <Link href="/auth" className="text-white/50 hover:text-white text-sm transition">
              Entrar
            </Link>
            <Link
              href="/create"
              className="bg-pink-500 hover:bg-pink-600 text-white text-sm px-4 py-1.5 rounded-full transition"
            >
              + Criar
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
