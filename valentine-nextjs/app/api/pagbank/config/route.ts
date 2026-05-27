import { withApi, jsonOk } from '@/lib/apiHandler'
import { updateClubPagSettings, getClubPagSettings } from '@/lib/pagamento/pagbankConfig'
import { errors } from '@/lib/errors'
import { z } from 'zod'

export const runtime = 'nodejs'

/**
 * GET /api/pagbank/config
 * Retorna configurações atuais do programa ClubPag.
 */
export const GET = withApi('pagbank.config.get', async () => {
  const settings = await getClubPagSettings()
  return jsonOk({ settings })
})

/**
 * PUT /api/pagbank/config
 * Atualiza configurações do programa ClubPag.
 *
 * Body: { settings: Record<string, unknown> }
 */
const PutSchema = z.object({
  settings: z.record(z.unknown()).refine(
    (v) => Object.keys(v).length > 0,
    { message: 'settings não pode ser vazio' }
  ),
})

export const PUT = withApi('pagbank.config.update', async (req, { log }) => {
  const body = await req.json().catch(() => ({}))
  const parsed = PutSchema.safeParse(body)

  if (!parsed.success) {
    log.warn('config_validation_failed', { issues: parsed.error.issues })
    throw errors.badRequest('Body inválido: ' + parsed.error.issues.map(i => i.message).join(', '))
  }

  await updateClubPagSettings(parsed.data.settings)
  log.info('clubepag_settings_updated', { keys: Object.keys(parsed.data.settings) })
  return jsonOk({ updated: true })
})
