import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getProjectBySlug } from '@/lib/projectRepository'
import { AcceptanceSchema } from '@/lib/projectSchema'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/rateLimit'
import { requireUser } from '@/lib/auth'

export const runtime = 'nodejs'

export const POST = withApi('acceptance.record', async (req, { ip }) => {
  enforceRateLimit(`acceptance:ip:${ip}`, 10, 60 * 60 * 1000)

  const data = AcceptanceSchema.parse(await readJson(req))
  enforceRateLimit(`acceptance:slug:${data.slug}`, 5, 60 * 60 * 1000)

  const project = await getProjectBySlug(data.slug)
  if (!project) throw errors.notFound('Projeto não encontrado')

  const db = supabaseAdmin()

  // 1-resposta-por-projeto via unique constraint (migração 002).
  // Conflito = idempotência: devolvemos a resposta original.
  const inserted = await db
    .from('project_acceptances')
    .insert([
      {
        project_id: project.id,
        answer: data.answer,
        message: data.message?.trim() || null,
      },
    ])
    .select('*')
    .maybeSingle()

  if (inserted.error) {
    if (inserted.error.code === '23505') {
      const existing = await db
        .from('project_acceptances')
        .select('*')
        .eq('project_id', project.id)
        .maybeSingle()
      if (existing.data) {
        throw errors.conflict('Este projeto já foi respondido')
      }
    }
    throw inserted.error
  }

  return jsonOk({ acceptance: inserted.data }, { status: 201 })
})

export const GET = withApi('acceptance.read', async (req) => {
  const user = await requireUser()
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('slug é obrigatório')

  const project = await getProjectBySlug(slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  if (project.owner_id !== user.id) throw errors.forbidden()

  const result = await supabaseAdmin()
    .from('project_acceptances')
    .select('*')
    .eq('project_id', project.id)
    .order('answered_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (result.error) throw result.error
  return jsonOk({ acceptance: result.data ?? null })
})
