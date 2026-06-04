'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { PresenteContext } from '../../../../../lib/presente/context'

// URL/origin do jogo (app externo, embutido por iframe). Em DEV cai no :5173;
// em produção exige NEXT_PUBLIC_JOGO_URL / NEXT_PUBLIC_JOGO_ORIGIN
// (jogo.espacoamori.com) — sem fallback p/ localhost, que apontaria pro nada
// no servidor (iframe em branco). Se faltar em prod, a tela não renderiza.
const DEV = process.env.NODE_ENV !== 'production'
const JOGO_URL = process.env.NEXT_PUBLIC_JOGO_URL ?? (DEV ? 'http://localhost:5173' : '')
const JOGO_ORIGIN = process.env.NEXT_PUBLIC_JOGO_ORIGIN ?? (DEV ? 'http://localhost:5173' : '')

/**
 * TelaJogo — embute o Romantic Love Quest e escuta o postMessage de conclusão.
 * Auto-gated por `ctx.extras.jogo.ativo` (gate canônico: coluna `addon_jogo`). Ao receber
 * 'jogo:completo' de uma origin confiável, marca concluído e persiste via
 * PATCH /api/jogo/progresso (same-origin — sem CORS). O listener é removido no
 * unmount.
 */
export default function TelaJogo({ ctx }: { ctx: PresenteContext }) {
  const ativo = ctx.extras.jogo.ativo
  const hashRef = useRef(ctx.meta.hash)
  const [completo, setCompleto] = useState(false)

  useEffect(() => {
    if (!ativo) return
    function onMessage(e: MessageEvent) {
      if (e.origin !== JOGO_ORIGIN) return
      const data = e.data as { type?: string } | null
      if (data?.type !== 'jogo:completo') return
      setCompleto(true)
      // Tracking de progresso (fire-and-forget), mas não engole o erro: loga
      // p/ aparecer no Sentry/console em vez de sumir silenciosamente.
      void fetch('/api/jogo/progresso', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ link_hash: hashRef.current, nivel: 1 }),
      })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
        })
        .catch((err) => console.error('[TelaJogo] falha ao salvar progresso:', err))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [ativo])

  if (!ativo) return null

  // Sem config de URL/origin em produção: não embute um iframe quebrado.
  if (!JOGO_URL || !JOGO_ORIGIN) {
    console.error('[TelaJogo] NEXT_PUBLIC_JOGO_URL/ORIGIN não configurados — tela do jogo oculta.')
    return null
  }

  const src = `${JOGO_URL}/?h=${encodeURIComponent(ctx.meta.hash)}`

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16 text-center"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-3xl space-y-6"
      >
        <h2
          className="text-3xl font-bold leading-tight"
          style={{ color: 'var(--color-text)', fontFamily: 'Dancing Script, cursive' }}
        >
          Nosso joguinho do amor
        </h2>

        <div
          className="relative w-full overflow-hidden rounded-2xl shadow-lg"
          style={{ aspectRatio: '16 / 9', border: '2px solid var(--ori-border)' }}
        >
          <iframe
            title="Romantic Love Quest"
            src={src}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; fullscreen"
            // Hardening: o jogo é nosso (jogo.espacoamori.com, origin diferente
            // da app), mas restringimos a scripts + acesso ao próprio storage.
            sandbox="allow-scripts allow-same-origin"
          />
        </div>

        {completo && (
          <motion.p
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-lg font-semibold"
            style={{ color: 'var(--color-primary)' }}
          >
            ✓ Jogo concluído — você desbloqueou tudo 💗
          </motion.p>
        )}
      </motion.div>
    </section>
  )
}
