// Logger estruturado JSON em produção, pretty em dev. Suporta contexto via .child().
// Em produção, cada linha é um objeto JSON consumível por Logflare/Datadog/Vercel logs.

type Fields = Record<string, unknown>
type Level = 'debug' | 'info' | 'warn' | 'error'

const LEVEL_ORDER: Record<Level, number> = { debug: 0, info: 1, warn: 2, error: 3 }

const MIN_LEVEL: Level =
  (process.env.LOG_LEVEL as Level) ?? (process.env.NODE_ENV === 'production' ? 'info' : 'debug')

function safeStringify(value: unknown): string {
  const seen = new WeakSet()
  return JSON.stringify(value, (_k, v) => {
    if (typeof v === 'object' && v !== null) {
      if (seen.has(v)) return '[Circular]'
      seen.add(v)
    }
    if (v instanceof Error) {
      return { name: v.name, message: v.message, stack: v.stack }
    }
    return v
  })
}

function emit(level: Level, msg: string, fields?: Fields) {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[MIN_LEVEL]) return
  const entry: Fields = { ts: new Date().toISOString(), level, msg, ...fields }
  const out = process.env.NODE_ENV === 'production'
    ? safeStringify(entry)
    : `[${entry.ts}] [${level.toUpperCase()}] ${msg}` + (fields ? ` ${safeStringify(fields)}` : '')

  ;(level === 'error' ? console.error : level === 'warn' ? console.warn : console.log)(out)
}

export interface Logger {
  debug: (msg: string, fields?: Fields) => void
  info: (msg: string, fields?: Fields) => void
  warn: (msg: string, fields?: Fields) => void
  error: (msg: string, fields?: Fields) => void
  child: (extra: Fields) => Logger
}

function create(base: Fields = {}): Logger {
  return {
    debug: (msg, f) => emit('debug', msg, { ...base, ...f }),
    info: (msg, f) => emit('info', msg, { ...base, ...f }),
    warn: (msg, f) => emit('warn', msg, { ...base, ...f }),
    error: (msg, f) => emit('error', msg, { ...base, ...f }),
    child: (extra) => create({ ...base, ...extra }),
  }
}

export const logger = create()
