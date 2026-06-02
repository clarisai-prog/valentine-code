'use client'

import { useEffect, useRef, useState } from 'react'

interface Props {
  text: string
  speed?: number
  onComplete?: () => void
  className?: string
  skip?: boolean
}

export default function TypewriterText({ text, speed = 35, onComplete, className, skip }: Props) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    setDisplayed('')
    setDone(false)

    // Respeita o usuário: pula a animação se ele desativou motion.
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || text.length === 0 || skip) {
      setDisplayed(text)
      setDone(true)
      onCompleteRef.current?.()
      return
    }

    let i = 0
    const interval = window.setInterval(() => {
      i++
      setDisplayed(text.slice(0, i))
      if (i >= text.length) {
        window.clearInterval(interval)
        setDone(true)
        onCompleteRef.current?.()
      }
    }, speed)

    return () => window.clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reinicia o efeito ao mudar text/speed; `skip` é lido só na 1ª execução
  }, [text, speed])

  return (
    <p className={className || 'text-on-surface text-lg leading-relaxed whitespace-pre-line font-light'}>
      <span aria-live="polite">{displayed}</span>
      {!done && (
        <span
          aria-hidden
          className="inline-block w-0.5 h-5 ml-0.5 animate-pulse align-middle"
          style={{ backgroundColor: 'var(--wiz-rose)' }}
        />
      )}
    </p>
  )
}
