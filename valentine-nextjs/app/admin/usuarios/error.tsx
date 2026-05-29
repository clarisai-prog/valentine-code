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
    console.error('[AdminUsuarios Error]', error)
  }, [error])

  return (
    <div className="p-8">
      <h1 className="text-xl font-bold text-[var(--color-text)] mb-2">Erro ao carregar usuários</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-2 font-mono">Digest: {error.digest}</p>
      <p className="text-[var(--color-text-muted)] text-sm mb-4 whitespace-pre-wrap">{error.message}</p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-[var(--ori-rose-primary)] text-white rounded-lg text-sm hover:opacity-90 transition"
      >
        Tentar novamente
      </button>
    </div>
  )
}
