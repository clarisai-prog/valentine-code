'use client'

interface Props {
  name: string
  variant?: 'valentine' | 'system'
  size?: number
  className?: string
  alt?: string
  style?: React.CSSProperties
}

export default function TildaIcon({ name, variant = 'valentine', size = 20, className = '', alt = '', style }: Props) {
  const src = `/icons/tilda/${variant}/${name}.svg`
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`inline-block flex-shrink-0 select-none ${className}`}
      loading="lazy"
      style={style}
    />
  )
}
