import 'server-only'
import { logger } from '@/lib/logger'

const BASE_URL =
  process.env.PAGBANK_ENV === 'sandbox' || process.env.NODE_ENV !== 'production'
    ? 'https://sandbox.api.pagseguro.com'
    : 'https://api.pagseguro.com'

const log = logger.child({ module: 'pagbankConfig' })

/**
 * Atualiza configurações do programa ClubPag via PagBank API.
 *
 * Endpoint: PUT /clubepag/settings
 * Documentação: https://developer.pagbank.com.br/reference/atualizar-configuracoes
 *
 * ⚠️ Schema do objeto `settings` não está completamente documentado.
 *    Recomenda-se consultar suporte PagBank para lista completa de campos.
 */
export async function updateClubPagSettings(settings: Record<string, unknown>): Promise<void> {
  const token = process.env.PAGBANK_TOKEN
  if (!token) {
    log.error('pagbank_token_ausente')
    throw new Error('PAGBANK_TOKEN não configurado')
  }

  const url = `${BASE_URL}/clubepag/settings`

  log.info('clubepag_settings_update', { url, keys: Object.keys(settings) })

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'X-API-VERSION': '1.0',
    },
    body: JSON.stringify({ settings }),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => 'unknown')
    log.error('clubepag_settings_failed', { status: res.status, body: body.slice(0, 500) })
    throw new Error(`PagBank config update failed: ${res.status} ${body.slice(0, 200)}`)
  }

  log.info('clubepag_settings_ok')
}

/**
 * Obtém configurações atuais do programa ClubPag.
 *
 * Endpoint: GET /clubepag/settings
 */
export async function getClubPagSettings(): Promise<Record<string, unknown>> {
  const token = process.env.PAGBANK_TOKEN
  if (!token) {
    log.error('pagbank_token_ausente')
    throw new Error('PAGBANK_TOKEN não configurado')
  }

  const url = `${BASE_URL}/clubepag/settings`

  log.info('clubepag_settings_get', { url })

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'X-API-VERSION': '1.0',
    },
  })

  if (!res.ok) {
    const body = await res.text().catch(() => 'unknown')
    log.error('clubepag_settings_get_failed', { status: res.status, body: body.slice(0, 500) })
    throw new Error(`PagBank config get failed: ${res.status} ${body.slice(0, 200)}`)
  }

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
  log.info('clubepag_settings_get_ok')
  return data
}
