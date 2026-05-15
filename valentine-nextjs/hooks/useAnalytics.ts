'use client'

import { useEffect, useRef, useCallback } from 'react'

type Event = 'open' | 'complete' | 'time_spent' | 'step_reached'

// Para evitar perder eventos quando a aba fecha, usamos sendBeacon (entrega garantida
// pelo browser mesmo no unload). Fallback para fetch quando sendBeacon não estiver disponível.
function send(slug: string, event: Event, data?: Record<string, unknown>) {
  const payload = JSON.stringify({ slug, event, data })
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' })
      const ok = navigator.sendBeacon('/api/analytics', blob)
      if (ok) return
    }
  } catch {
    /* cai no fetch */
  }
  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => null)
}

/**
 * Rastreia abertura, tempo na página e progressão sem duplicar em StrictMode.
 *  - `open` é despachado uma única vez por slug e sessão.
 *  - `time_spent` é enviado a cada 30s e no `pagehide` (mais confiável que `unmount`).
 *  - `complete` pode ser disparado manualmente; usa flag para não inflar contagem.
 */
export function useAnalytics(slug: string) {
  const startRef = useRef<number>(0)
  const openedRef = useRef(false)
  const completedRef = useRef(false)

  useEffect(() => {
    if (!slug || openedRef.current) return
    openedRef.current = true
    startRef.current = Date.now()
    send(slug, 'open')

    const interval = window.setInterval(() => {
      const seconds = Math.round((Date.now() - startRef.current) / 1000)
      send(slug, 'time_spent', { seconds })
    }, 30_000)

    const flushTime = () => {
      const seconds = Math.round((Date.now() - startRef.current) / 1000)
      send(slug, 'time_spent', { seconds })
    }

    const onPageHide = () => flushTime()
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushTime()
    }

    window.addEventListener('pagehide', onPageHide)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('pagehide', onPageHide)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [slug])

  const trackStep = useCallback(
    (step: string) => {
      if (!slug) return
      send(slug, 'step_reached', { step })
    },
    [slug],
  )

  const trackComplete = useCallback(() => {
    if (!slug || completedRef.current) return
    completedRef.current = true
    send(slug, 'complete')
  }, [slug])

  return { trackStep, trackComplete }
}
