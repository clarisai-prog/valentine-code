'use client'

import { useEffect, useRef, useCallback } from 'react'

type Event = 'open' | 'complete' | 'time_spent' | 'step_reached'

async function sendEvent(slug: string, event: Event, data?: Record<string, any>) {
  await fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, event, data }),
  }).catch(() => {})
}

/**
 * Hook que:
 * 1. Registra 'open' ao montar
 * 2. Registra 'time_spent' a cada 30s e ao desmontar
 * 3. Expõe `trackStep` para registrar progressão
 * 4. Expõe `trackComplete` para marcar conclusão
 */
export function useAnalytics(slug: string) {
  const startRef = useRef(Date.now())
  const sentOpen = useRef(false)

  useEffect(() => {
    if (!slug || sentOpen.current) return
    sentOpen.current = true
    sendEvent(slug, 'open')

    const interval = setInterval(() => {
      const seconds = Math.round((Date.now() - startRef.current) / 1000)
      sendEvent(slug, 'time_spent', { seconds })
    }, 30_000)

    return () => {
      clearInterval(interval)
      const seconds = Math.round((Date.now() - startRef.current) / 1000)
      sendEvent(slug, 'time_spent', { seconds })
    }
  }, [slug])

  const trackStep = useCallback((step: string) => {
    sendEvent(slug, 'step_reached', { step })
  }, [slug])

  const trackComplete = useCallback(() => {
    sendEvent(slug, 'complete')
  }, [slug])

  return { trackStep, trackComplete }
}
