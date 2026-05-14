'use client'

import { useEffect } from 'react'
import { useAnalytics } from '@/hooks/useAnalytics'

interface Props {
  slug: string
}

/**
 * Componente client-side invisível que rastreia abertura e tempo na página.
 * Inserido no page.tsx (Server Component) via composição.
 */
export default function AnalyticsTracker({ slug }: Props) {
  const { trackComplete } = useAnalytics(slug)

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY + window.innerHeight
      const total = document.body.scrollHeight
      if (scrolled / total > 0.9) trackComplete()
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [trackComplete])

  return null
}
