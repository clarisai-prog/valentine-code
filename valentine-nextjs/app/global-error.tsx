'use client'

import { useEffect } from 'react'

// global-error captura falhas que ocorrem ANTES do RootLayout renderizar.
// Mantém visual mínimo (sem dependências de tema/CSS personalizado).
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[global.unhandled]', { message: error.message, digest: error.digest })
  }, [error])
  return (
    <html lang="pt-BR">
      <body style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        fontFamily: 'system-ui, sans-serif',
        background: '#0D0510',
        color: '#FFE4EF',
        padding: 24,
        textAlign: 'center',
      }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Algo quebrou na inicialização</h1>
        <p style={{ opacity: 0.6, maxWidth: 360 }}>
          Não foi possível carregar a página. Atualize ou tente novamente em alguns minutos.
        </p>
        <button
          onClick={reset}
          style={{
            background: '#FF3D7F',
            color: 'white',
            padding: '12px 24px',
            borderRadius: 9999,
            border: 'none',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Tentar novamente
        </button>
      </body>
    </html>
  )
}
