// Hook de instrumentação do Next 15. Roda uma única vez por boot.
// Sentry é carregado de forma lazy — sem custo se SENTRY_DSN não estiver definido.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config')
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config')
  }
}

// Next 15.3+ — conecta errors de requisição ao Sentry automaticamente.
// captureRequestError é o nome real do export no @sentry/nextjs v10.
export { captureRequestError as onRequestError } from '@sentry/nextjs'
