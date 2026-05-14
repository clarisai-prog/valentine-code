type Level = 'info' | 'warn' | 'error'

const isDev = process.env.NODE_ENV !== 'production'

function log(level: Level, context: string, message: string, data?: unknown) {
  if (level === 'error' || isDev) {
    const ts = new Date().toISOString()
    const prefix = `[${ts}] [${level.toUpperCase()}] [${context}]`
    if (data !== undefined) {
      console[level](`${prefix} ${message}`, data)
    } else {
      console[level](`${prefix} ${message}`)
    }
  }
}

export const logger = {
  info:  (ctx: string, msg: string, data?: unknown) => log('info',  ctx, msg, data),
  warn:  (ctx: string, msg: string, data?: unknown) => log('warn',  ctx, msg, data),
  error: (ctx: string, msg: string, data?: unknown) => log('error', ctx, msg, data),
}
