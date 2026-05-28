import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

/**
 * Endpoint de challenge para o Connect Token Challenge do PagBank.
 * O PagBank faz um POST nesta URL durante o fluxo de OAuth2 Connect
 * para verificar a posse da aplicação.
 *
 * URL pública: POST https://app.espacoamori.com/api/pagbank/challenge
 */
export const POST = withApi('pagbank_challenge', async (req: NextRequest) => {
  const body = await req.json().catch(() => ({}))
  const headers: Record<string, string> = {}
  req.headers.forEach((v, k) => { headers[k] = v })

  logger.info('pagbank_challenge_received', {
    body,
    headers,
    url: req.url,
    ip: req.headers.get('x-forwarded-for') || 'unknown',
  })

  // TODO: implementar resposta correta do challenge quando o PagBank enviar o payload.
  // Por enquanto, loga tudo para entender o formato exato.

  return jsonOk({
    received: true,
    message: 'Challenge logged. Waiting for payload analysis.',
  })
})

export const GET = withApi('pagbank_challenge_get', async () => {
  return jsonOk({ message: 'PagBank Connect Challenge endpoint is active. Use POST.' })
})
