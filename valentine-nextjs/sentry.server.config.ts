import * as Sentry from '@sentry/nextjs'

const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
    debug: false,
    // Remove PII antes de enviar ao Sentry — LGPD Art. 5º (minimização)
    beforeSend(event) {
      if (event.request) {
        delete event.request.cookies
        delete event.request.headers
        if (event.request.data && typeof event.request.data === 'object') {
          const d = event.request.data as Record<string, unknown>
          if ('password' in d) d.password = '[REDACTED]'
          if ('email' in d) d.email = '[REDACTED]'
        }
      }
      if (event.user) {
        delete event.user.email
        delete event.user.ip_address
        delete event.user.username
      }
      return event
    },
  })
}
