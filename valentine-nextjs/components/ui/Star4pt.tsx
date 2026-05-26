'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/infra/utils'

interface Star4ptProps {
  size?: number
  color?: string
  className?: string
  animate?: boolean
}

export default function Star4pt({
  size = 12,
  color = '#D4A853',
  className,
  animate = true,
}: Star4ptProps) {
  const star = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      className={cn(className)}
    >
      <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
    </svg>
  )

  if (!animate) return star

  return (
    <motion.div
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.7, 1, 0.7],
      }}
      transition={{
        duration: 2 + Math.random(),
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={cn(className)}
    >
      {star}
    </motion.div>
  )
}
