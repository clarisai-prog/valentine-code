import Image from 'next/image'
import { cn } from '@/lib/infra/utils'

interface PolaroidProps {
  src: string
  alt: string
  caption?: string
  rotation?: number
  width?: number
  height?: number
  className?: string
}

export default function Polaroid({
  src,
  alt,
  caption,
  rotation = 0,
  width = 220,
  height = 260,
  className,
}: PolaroidProps) {
  return (
    <div
      className={cn(
        'bg-white p-3 pb-10 shadow-polaroid',
        'transition-transform duration-300 hover:scale-[1.02]',
        className
      )}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <div className="relative overflow-hidden" style={{ width, height }}>
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          loading="lazy"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      {caption && (
        <p className="mt-3 text-center font-body text-[13px] text-[#2D2D3A] leading-relaxed">
          {caption}
        </p>
      )}
    </div>
  )
}
