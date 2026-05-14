'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'

export default function NavBar() {
  const { authenticated, email, loading, logout } = useAuth()
  const router = useRouter()

  async function handleLogout() {
    await logout()
    router.push('/')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 bg-black/20 backdrop-blur-md border-b border-white/5">
      <Link href="/" className="text-pink-300 font-bold text-lg tracking-tight">💌 Valentine</Link>

      <div className="flex items-center gap-3">
        {!loading && (
          <>
            {authenticated ? (
              <>
                <Link href="/dashboard" className="text-white/50 hover:text-white text-sm transition">📊 Dashboard</Link>
                <span className="text-white/20 text-xs hidden sm:block truncate max-w-[120px]">{email}</span>
                <button
                  onClick={handleLogout}
                  className="text-white/40 hover:text-white text-sm transition"
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link href="/auth" className="text-white/50 hover:text-white text-sm transition">Entrar</Link>
                <Link
                  href="/create"
                  className="bg-pink-500 hover:bg-pink-600 text-white text-sm px-4 py-1.5 rounded-full transition"
                >
                  + Criar
                </Link>
              </>
            )}
          </>
        )}
      </div>
    </nav>
  )
}
