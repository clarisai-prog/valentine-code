'use client'

import { useEffect } from 'react'
import Link from 'next/link'

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: Props) {
  useEffect(() => {
    // Log estruturado no client — capturado pelo Sentry/Vercel logs se configurados.
    console.error('[client.unhandled]', {
      message: error.message,
      digest: error.digest,
      stack: error.stack,
    })
  }, [error])

  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6 gap-6">
      <div className="text-7xl" aria-hidden>😢</div>
      <h1 className="text-4xl font-bold text-white">Algo deu errado</h1>
      <p className="text-white/60 text-lg max-w-sm">
        Ocorreu um erro inesperado. Tente de novo ou volte para o início.
      </p>
      {error.digest && (
        <p className="text-white/30 text-xs font-mono">
          ID do erro: {error.digest}
        </p>
      )}
      <div className="flex gap-4">
        <button
          onClick={reset}
          className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full font-semibold transition"
        >
          Tentar novamente
        </button>
        <Link
          href="/"
          className="border border-white/20 text-white/70 hover:text-white px-6 py-3 rounded-full transition"
        >
          ← Início
        </Link>
      </div>
    </main>
  )
}
