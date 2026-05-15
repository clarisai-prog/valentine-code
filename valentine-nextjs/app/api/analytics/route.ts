import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getProjectBySlug } from '@/lib/projectRepository'
import { AnalyticsEventSchema } from '@/lib/projectSchema'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/rateLimit'
import { requireUser } from '@/lib/auth'

export const runtime = 'nodejs'

export const POST = withApi('analytics.track', async (req, { ip }) => {
  // Endpoint anônimo: limite agressivo por IP para evitar inflação de métricas.
  enforceRateLimit(`analytics:ip:${ip}`, 120, 60 * 1000)

  const data = AnalyticsEventSchema.parse(await readJson(req))
  enforceRateLimit(`analytics:slug:${data.slug}`, 600, 60 * 1000)

  const project = await getProjectBySlug(data.slug)
  if (!project) throw errors.notFound('Projeto não encontrado')

  // Sanitiza properties para no máximo 2KB serializados (evita event-payload abuse).
  // O type Json do schema é compatível com objetos simples — cast é seguro aqui.
  const properties = sanitizeProperties(data.data)

  const insert = await supabaseAdmin()
    .from('analytics_events')
    .insert([
      {
        project_id: project.id,
        event: data.event,
        properties: properties as never, // Json indexed; sanitizado para shape válido acima.
      },
    ])

  if (insert.error) throw insert.error
  return jsonOk()
})

export const GET = withApi('analytics.read', async (req) => {
  // Read-only: apenas dono do projeto.
  const user = await requireUser()
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('slug é obrigatório')

  const project = await getProjectBySlug(slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  if (project.owner_id !== user.id) throw errors.forbidden()

  const db = supabaseAdmin()
  const [analytics, acceptance, lovedSongs, quizResponses] = await Promise.all([
    db.from('analytics_events').select('event, properties, created_at').eq('project_id', project.id).order('created_at', { ascending: false }).limit(1000),
    db.from('project_acceptances').select('*').eq('project_id', project.id).order('answered_at', { ascending: false }).limit(1),
    db.from('loved_songs').select('*').eq('project_id', project.id),
    db.from('quiz_responses').select('*').eq('project_id', project.id),
  ])

  if (analytics.error) throw analytics.error
  if (acceptance.error) throw acceptance.error
  if (lovedSongs.error) throw lovedSongs.error
  if (quizResponses.error) throw quizResponses.error

  return jsonOk({
    analytics: analytics.data,
    accepted: (acceptance.data?.[0]?.answer ?? null) === 'yes',
    lovedSongs: lovedSongs.data,
    quizResponses: quizResponses.data,
  })
})

function sanitizeProperties(raw: unknown): Record<string, unknown> | null {
  if (raw == null) return null
  if (typeof raw !== 'object' || Array.isArray(raw)) return null
  // Limita pares a 8 chaves; valores a primitivos. Sem objetos aninhados.
  const out: Record<string, unknown> = {}
  let count = 0
  for (const [k, v] of Object.entries(raw)) {
    if (count >= 8) break
    if (typeof k !== 'string' || k.length > 40) continue
    if (v === null || ['string', 'number', 'boolean'].includes(typeof v)) {
      out[k] = typeof v === 'string' ? v.slice(0, 200) : v
      count++
    }
  }
  return out
}
