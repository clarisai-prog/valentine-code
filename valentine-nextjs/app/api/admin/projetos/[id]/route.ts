import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface Params { id: string }

export const GET = withApi<Params>('admin.projetos.detail', async (_req, { params, log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { data: project, error } = await db
    .from('projects')
    .select('*')
    .eq('id', params.id)
    .single()
  if (error || !project) throw errors.notFound('Projeto não encontrado')

  const [sectionsRes, acceptanceRes, analyticsRes] = await Promise.all([
    db.from('project_sections').select('*').eq('project_id', params.id).order('order'),
    db.from('project_acceptances').select('*').eq('project_id', params.id).maybeSingle(),
    db.from('analytics_events').select('event, created_at').eq('project_id', params.id).order('created_at'),
  ])

  let owner = null
  if (project.owner_id) {
    const { data } = await db.from('profiles').select('id, email, full_name').eq('id', project.owner_id).single()
    owner = data
  }

  log.info('admin.projetos.detail', { projectId: params.id })
  return jsonOk({
    project,
    owner,
    sections: sectionsRes.data ?? [],
    acceptance: acceptanceRes.data ?? null,
    analytics: analyticsRes.data ?? [],
  })
})

const patchSchema = z.object({
  status: z.enum(['draft', 'published']).optional(),
}).strict()

export const PATCH = withApi<Params>('admin.projetos.update', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const body = await req.json()
  const payload = patchSchema.parse(body)

  const db = supabaseAdmin()

  const { data, error } = await db
    .from('projects')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', params.id)
    .select('id, slug, status')
    .single()
  if (error) throw error

  // Registra a ação para auditoria
  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'update_project',
    target_table: 'projects',
    target_id: params.id,
    details: payload,
  })

  log.info('admin.projetos.update', { projectId: params.id, payload })
  return jsonOk({ data })
})

export const DELETE = withApi<Params>('admin.projetos.delete', async (_req, { params, log }) => {
  const admin = await requireAdmin()
  const db = supabaseAdmin()

  const { error } = await db.from('projects').delete().eq('id', params.id)
  if (error) throw error

  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'delete_project',
    target_table: 'projects',
    target_id: params.id,
    details: null,
  })

  log.info('admin.projetos.delete', { projectId: params.id })
  return jsonOk({ deleted: true })
})
