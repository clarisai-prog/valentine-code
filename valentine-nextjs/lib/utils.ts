import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

// Returns zodiac sign name (pt-BR) from MM-DD string, or empty string if invalid.
export function signoFromMmDd(mmdd: string): string {
  if (!mmdd || !/^\d{2}-\d{2}$/.test(mmdd)) return ''
  const [mm, dd] = mmdd.split('-').map(Number)
  const d = mm * 100 + dd
  if (d >= 321 && d <= 420) return 'áries'
  if (d >= 421 && d <= 520) return 'touro'
  if (d >= 521 && d <= 620) return 'gêmeos'
  if (d >= 621 && d <= 722) return 'câncer'
  if (d >= 723 && d <= 822) return 'leão'
  if (d >= 823 && d <= 922) return 'virgem'
  if (d >= 923 && d <= 1022) return 'libra'
  if (d >= 1023 && d <= 1121) return 'escorpião'
  if (d >= 1122 && d <= 1221) return 'sagitário'
  if (d >= 1222 || d <= 119) return 'capricórnio'
  if (d >= 120 && d <= 218) return 'aquário'
  if (d >= 219 && d <= 320) return 'peixes'
  return ''
}

export function projectUrl(slug: string): string {
  const base =
    typeof window !== 'undefined'
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000')
  return `${base}/p/${slug}`
}
