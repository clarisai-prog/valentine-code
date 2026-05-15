'use client'

import { useEffect, useRef } from 'react'
import { useAnalytics } from '@/hooks/useAnalytics'

interface Props {
  slug: string
}

export default function AnalyticsTracker({ slug }: Props) {
  const { trackComplete } = useAnalytics(slug)
  const fired = useRef(false)

  useEffect(() => {
    if (fired.current) return
    const onScroll = () => {
      if (fired.current) return
      const scrolled = window.scrollY + window.innerHeight
      const total = document.documentElement.scrollHeight || document.body.scrollHeight
      if (total > 0 && scrolled / total > 0.9) {
        fired.current = true
        trackComplete()
        window.removeEventListener('scroll', onScroll)
      }
    }
    // throttle leve via rAF — evita custo em scroll rápido.
    let scheduled = false
    const handler = () => {
      if (scheduled) return
      scheduled = true
      requestAnimationFrame(() => {
        scheduled = false
        onScroll()
      })
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [trackComplete])

  return null
}
