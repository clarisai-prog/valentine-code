import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getPresenteByHash } from '@/lib/repositories/presenteRepository'
import { AnalyticsEventSchema } from '@/lib/validations'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { requireUser } from '@/lib/auth/auth'

export const runtime = 'nodejs'

export const POST = withApi('analytics.track', async (req, { ip }) => {
  // Analytics descartado no novo schema — endpoint no-op para não quebrar clientes legados.
  enforceRateLimit(`analytics:ip:${ip}`, 120, 60 * 1000)

  const data = AnalyticsEventSchema.parse(await readJson(req))
  enforceRateLimit(`analytics:slug:${data.slug}`, 600, 60 * 1000)

  const presente = await getPresenteByHash(data.slug)
  if (!presente) throw errors.notFound('Presente não encontrado')

  // No-op: não insere mais em analytics_events (tabela legada será removida)
  return jsonOk({ tracked: false, reason: 'analytics_events descartado no novo schema' })
})

export const GET = withApi('analytics.read', async (req) => {
  const user = await requireUser()
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('slug é obrigatório')

  const presente = await getPresenteByHash(slug)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const db = supabaseAdmin()
  const [propostas] = await Promise.all([
    db.from('propostas').select('*').eq('presente_id', presente.id).maybeSingle(),
  ])

  if (propostas.error) throw propostas.error

  return jsonOk({
    analytics: [], // legado descartado
    accepted: (propostas.data?.resposta ?? null) === 'sim',
    lovedSongs: [], // legado descartado
    quizResponses: [], // legado descartado
  })
})
