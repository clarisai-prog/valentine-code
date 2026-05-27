'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

interface Props {
  name: string
  variant?: 'valentine' | 'system'
  size?: number
  className?: string
  alt?: string
  style?: React.CSSProperties
}

const CACHE = new Map<string, string>()

export default function TildaIcon({ name, variant = 'valentine', size = 20, className = '', alt = '', style }: Props) {
  const src = `/icons/tilda/${variant}/${name}.svg`
  const [svgHtml, setSvgHtml] = useState<string | null>(CACHE.get(src) ?? null)
  const containerRef = useRef<HTMLSpanElement>(null)

  const loadSvg = useCallback(async () => {
    if (CACHE.has(src)) {
      setSvgHtml(CACHE.get(src)!)
      return
    }
    try {
      const res = await fetch(src)
      if (!res.ok) return
      let text = await res.text()
      // Remove XML declaration and comments
      text = text.replace(/<?xml[^?]*\?>/g, '')
      text = text.replace(/<!--[\s\S]*?-->/g, '')
      // Ensure fill uses currentColor (fallback if any inline fill remains)
      text = text.replace(/fill:#FFFFFF;/gi, 'fill:currentColor;')
      text = text.replace(/fill:#fff;/gi, 'fill:currentColor;')
      text = text.replace(/fill:#000000;/gi, 'fill:currentColor;')
      text = text.replace(/fill:#000;/gi, 'fill:currentColor;')
      CACHE.set(src, text)
      setSvgHtml(text)
    } catch {
      // silently fail; icon just won't render
    }
  }, [src])

  useEffect(() => {
    if (!svgHtml) loadSvg()
  }, [svgHtml, loadSvg])

  // If still loading, render an invisible placeholder to avoid layout shift
  if (!svgHtml) {
    return (
      <span
        ref={containerRef}
        aria-label={alt}
        role="img"
        className={`inline-block flex-shrink-0 select-none ${className}`}
        style={{ width: size, height: size, ...style }}
      />
    )
  }

  return (
    <span
      ref={containerRef}
      aria-label={alt}
      role="img"
      className={`inline-block flex-shrink-0 select-none ${className}`}
      style={{ width: size, height: size, ...style }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  )
}
