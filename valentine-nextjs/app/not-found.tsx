import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Página não encontrada',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6 gap-6">
      <div className="text-7xl animate-float" aria-hidden>💔</div>
      <h1 className="text-4xl font-bold text-white">Página não encontrada</h1>
      <p className="text-white/60 text-lg max-w-sm">
        Este link pode ter expirado ou nunca existiu. Que tal criar o seu?
      </p>
      <Link
        href="/create"
        className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-full font-semibold transition"
      >
        Criar minha página
      </Link>
    </main>
  )
}
