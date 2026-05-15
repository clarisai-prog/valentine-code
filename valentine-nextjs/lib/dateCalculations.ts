// Cálculos de duração de relacionamento — zero dependências externas.

export interface Duration {
  years: number
  months: number
  days: number
  hours: number
  minutes: number
  seconds: number
  totalDays: number
}

export function calcDuration(startDate: Date, now: Date = new Date()): Duration {
  const totalMs = Math.max(0, now.getTime() - startDate.getTime())
  const totalDays = Math.floor(totalMs / 86_400_000)

  let years = now.getFullYear() - startDate.getFullYear()
  let months = now.getMonth() - startDate.getMonth()
  let days = now.getDate() - startDate.getDate()

  if (days < 0) {
    months--
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate()
  }
  if (months < 0) {
    years--
    months += 12
  }

  // Base exata (anos + meses + dias a partir da data de início)
  const base = new Date(
    startDate.getFullYear() + years,
    startDate.getMonth() + months,
    startDate.getDate() + days,
    startDate.getHours(),
    startDate.getMinutes(),
    startDate.getSeconds(),
  )
  const rem = Math.max(0, now.getTime() - base.getTime())
  const hours = Math.floor(rem / 3_600_000)
  const minutes = Math.floor((rem % 3_600_000) / 60_000)
  const seconds = Math.floor((rem % 60_000) / 1_000)

  return { years, months, days, hours, minutes, seconds, totalDays }
}

// ─── Estação do ano (Hemisfério Sul — Brasil) ─────────────────────────────────

export interface Season {
  name: string
  emoji: string
}

export function calcSeason(date: Date): Season {
  const m = date.getMonth() + 1
  const d = date.getDate()
  if ((m === 12 && d >= 21) || m === 1 || m === 2 || (m === 3 && d <= 20))
    return { name: 'Verão', emoji: '☀️' }
  if ((m === 3 && d >= 21) || m === 4 || m === 5 || (m === 6 && d <= 20))
    return { name: 'Outono', emoji: '🍂' }
  if ((m === 6 && d >= 21) || m === 7 || m === 8 || (m === 9 && d <= 22))
    return { name: 'Inverno', emoji: '❄️' }
  return { name: 'Primavera', emoji: '🌸' }
}

// ─── Fase da Lua (algoritmo — sem API) ───────────────────────────────────────

export interface MoonPhase {
  name: string
  emoji: string
}

export function calcMoonPhase(date: Date): MoonPhase {
  // Lua nova de referência: 6 Jan 2000 18:14 UTC (JD 2451550.1)
  const REF = new Date(Date.UTC(2000, 0, 6, 18, 14)).getTime()
  const CYCLE = 29.53058867 * 86_400_000
  const phase = ((((date.getTime() - REF) % CYCLE) + CYCLE) % CYCLE) / CYCLE

  if (phase < 0.0625) return { name: 'Lua Nova', emoji: '🌑' }
  if (phase < 0.1875) return { name: 'Crescente', emoji: '🌒' }
  if (phase < 0.3125) return { name: 'Quarto Crescente', emoji: '🌓' }
  if (phase < 0.4375) return { name: 'Gibosa Crescente', emoji: '🌔' }
  if (phase < 0.5625) return { name: 'Lua Cheia', emoji: '🌕' }
  if (phase < 0.6875) return { name: 'Gibosa Minguante', emoji: '🌖' }
  if (phase < 0.8125) return { name: 'Quarto Minguante', emoji: '🌗' }
  if (phase < 0.9375) return { name: 'Minguante', emoji: '🌘' }
  return { name: 'Lua Nova', emoji: '🌑' }
}

// ─── Dia da semana ────────────────────────────────────────────────────────────

const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']

export function calcWeekday(date: Date): string {
  return WEEKDAYS[date.getDay()]
}

// ─── Luas cheias desde a data ─────────────────────────────────────────────────

export function calcFullMoonsSince(startDate: Date, now: Date = new Date()): number {
  const REF = new Date(Date.UTC(2000, 0, 6, 18, 14)).getTime()
  const CYCLE = 29.53058867 * 86_400_000
  const phaseStart = ((((startDate.getTime() - REF) % CYCLE) + CYCLE) % CYCLE) / CYCLE
  const phaseNow = ((((now.getTime() - REF) % CYCLE) + CYCLE) % CYCLE) / CYCLE
  const totalCycles = (now.getTime() - startDate.getTime()) / CYCLE
  // Luas cheias completas
  let count = Math.floor(totalCycles)
  // Ajusta se passamos pelo ponto de lua cheia mais de uma vez
  if (phaseNow < phaseStart) count++
  return Math.max(0, count)
}

// ─── Conquistas ───────────────────────────────────────────────────────────────

export interface Achievement {
  emoji: string
  title: string
  subtitle: string
  unlocked: boolean
  daysRequired: number
}

const MILESTONES: { emoji: string; title: string; subtitle: string; days: number }[] = [
  { emoji: '🌱', title: '1 Semana',   subtitle: 'Os primeiros 7 dias juntos',      days: 7   },
  { emoji: '🌙', title: '1 Mês',      subtitle: 'Um mês de memórias',              days: 30  },
  { emoji: '💫', title: '100 Dias',   subtitle: 'Cem dias de amor',                days: 100 },
  { emoji: '🌸', title: '6 Meses',    subtitle: 'Meio ano inesquecível',            days: 183 },
  { emoji: '🎂', title: '1 Ano',      subtitle: 'Primeiro aniversário',            days: 365 },
  { emoji: '✨', title: '500 Dias',   subtitle: 'Quinhentos dias juntos',           days: 500 },
  { emoji: '🔥', title: '2 Anos',     subtitle: 'Dois anos de história',           days: 730 },
  { emoji: '💎', title: '1000 Dias',  subtitle: 'Um milhar de dias de amor',       days: 1000 },
  { emoji: '🏆', title: '3 Anos',     subtitle: 'Três anos de cumplicidade',       days: 1095 },
  { emoji: '👑', title: '5 Anos',     subtitle: 'Cinco anos, um universo',         days: 1825 },
]

export function calcAchievements(startDate: Date, now: Date = new Date()): Achievement[] {
  const { totalDays } = calcDuration(startDate, now)
  return MILESTONES.map((m) => ({
    emoji: m.emoji,
    title: m.title,
    subtitle: m.subtitle,
    unlocked: totalDays >= m.days,
    daysRequired: m.days,
  }))
}

// ─── Curiosidades ─────────────────────────────────────────────────────────────

export interface Curiosity {
  emoji: string
  label: string
  value: string
}

export function calcCuriosities(startDate: Date, city?: string, now: Date = new Date()): Curiosity[] {
  const season = calcSeason(startDate)
  const moon = calcMoonPhase(startDate)
  const weekday = calcWeekday(startDate)
  const fullMoons = calcFullMoonsSince(startDate, now)
  const { totalDays } = calcDuration(startDate, now)

  const dayOfYear = Math.floor(
    (startDate.getTime() - new Date(startDate.getFullYear(), 0, 0).getTime()) / 86_400_000,
  )
  const yearPercent = Math.round((dayOfYear / 365) * 100)

  const items: Curiosity[] = [
    {
      emoji: season.emoji,
      label: 'Estação do ano',
      value: `Vocês começaram no ${season.name}`,
    },
    {
      emoji: '📅',
      label: 'Dia da semana',
      value: `Uma ${weekday} especial`,
    },
    {
      emoji: moon.emoji,
      label: 'Fase da Lua',
      value: moon.name,
    },
    {
      emoji: '🌕',
      label: 'Luas Cheias juntos',
      value: `${fullMoons} luas cheias`,
    },
    {
      emoji: '💞',
      label: 'Dias juntos',
      value: `${totalDays.toLocaleString('pt-BR')} dias`,
    },
    {
      emoji: '📆',
      label: 'Posição no ano',
      value: `No ${yearPercent}% do ano de ${startDate.getFullYear()}`,
    },
  ]

  if (city) {
    items.splice(1, 0, {
      emoji: '📍',
      label: 'Cidade',
      value: city,
    })
  }

  return items
}

// ─── Stats para CoupleWrapped ─────────────────────────────────────────────────

export interface WrappedStat {
  value: string
  label: string
  color: string
}

export function calcWrappedStats(startDate: Date, now: Date = new Date()): WrappedStat[] {
  const { years, months, totalDays } = calcDuration(startDate, now)
  const fullMoons = calcFullMoonsSince(startDate, now)
  const totalHours = Math.floor(totalDays * 24)
  const totalMinutes = totalHours * 60
  const totalSeasons = Math.floor((years * 12 + months) / 3)

  return [
    { value: totalDays.toLocaleString('pt-BR'),     label: 'dias juntos',     color: 'from-pink-400 to-rose-500'     },
    { value: totalHours.toLocaleString('pt-BR'),    label: 'horas de amor',   color: 'from-purple-400 to-violet-500' },
    { value: totalMinutes.toLocaleString('pt-BR'),  label: 'minutos vividos', color: 'from-amber-400 to-orange-500'  },
    { value: String(fullMoons),                     label: 'luas cheias',     color: 'from-blue-400 to-indigo-500'   },
    { value: String(totalSeasons),                  label: 'estações',        color: 'from-emerald-400 to-teal-500'  },
    { value: String(years > 0 ? years : `< 1`),    label: 'anos de história',color: 'from-red-400 to-pink-500'      },
  ]
}
