'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  text: string
  speed?: number        // ms por caractere
  onComplete?: () => void
}

export default function TypewriterText({ text, speed = 35, onComplete }: Props) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    setDisplayed('')
    setDone(false)
    let i = 0
    const interval = setInterval(() => {
      i++
      setDisplayed(text.slice(0, i))
      if (i >= text.length) {
        clearInterval(interval)
        setDone(true)
        onComplete?.()
      }
    }, speed)
    return () => clearInterval(interval)
  }, [text, speed, onComplete])

  return (
    <div className="relative">
      <p className="text-white/90 text-lg leading-relaxed whitespace-pre-line font-light">
        {displayed}
        {!done && (
          <span className="inline-block w-0.5 h-5 bg-pink-400 ml-0.5 animate-pulse align-middle" />
        )}
      </p>
    </div>
  )
}
