'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[Admin Error]', error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)]">
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">Erro no painel admin</h1>
        <p className="text-[var(--color-text-muted)] text-sm mb-2 font-mono">Digest: {error.digest}</p>
        <p className="text-[var(--color-text-muted)] text-sm mb-6 whitespace-pre-wrap max-w-md">{error.message}</p>
        <button
          onClick={reset}
          className="px-4 py-2 bg-[var(--ori-rose-primary)] text-white rounded-lg text-sm hover:opacity-90 transition"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  )
}
