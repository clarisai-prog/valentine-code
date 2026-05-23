'use client'

interface Props {
  position?: 'top' | 'bottom'
  /** CSS color value ou var() — e.g. "var(--wiz-card)" ou "#FFFFFF" */
  fill: string
  height?: number
  /** 1 = suave · 2 = médio · 3 = dramático */
  variant?: 1 | 2 | 3
}

const PATHS_BOTTOM: Record<1 | 2 | 3, string> = {
  1: 'M0,0 L1440,0 L1440,26 C960,40 480,12 0,30 Z',
  2: 'M0,0 L1440,0 L1440,22 C1200,38 960,8 720,28 C480,44 240,12 0,26 Z',
  3: 'M0,0 L1440,0 L1440,20 C1350,38 1260,6 1170,26 C1080,42 990,8 900,26 C810,42 720,8 630,26 C540,42 450,10 360,26 C270,42 180,8 90,24 C50,38 20,14 0,22 Z',
}

const PATHS_TOP: Record<1 | 2 | 3, string> = {
  1: 'M0,14 C480,0 960,28 1440,12 L1440,40 L0,40 Z',
  2: 'M0,18 C360,4 720,30 1080,14 C1260,6 1380,24 1440,18 L1440,40 L0,40 Z',
  3: 'M0,20 C90,6 180,32 270,18 C360,4 450,30 540,16 C630,4 720,30 810,16 C900,4 990,30 1080,14 C1170,4 1260,28 1350,16 C1400,8 1430,24 1440,18 L1440,40 L0,40 Z',
}

export default function TornEdge({
  position = 'bottom',
  fill,
  height = 32,
  variant = 2,
}: Props) {
  const d = position === 'bottom' ? PATHS_BOTTOM[variant] : PATHS_TOP[variant]

  return (
    <svg
      viewBox="0 0 1440 40"
      preserveAspectRatio="none"
      width="100%"
      height={height}
      aria-hidden
      style={{
        display: 'block',
        color: fill,
        marginTop: position === 'bottom' ? -1 : undefined,
        marginBottom: position === 'top' ? -1 : undefined,
      }}
    >
      <path d={d} fill="currentColor" />
    </svg>
  )
}
