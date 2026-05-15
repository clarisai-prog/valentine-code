import { revalidateTag } from 'next/cache'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import {
  deleteProjectBySlug,
  getProjectBySlug,
  updateProjectBySlug,
} from '@/lib/projectRepository'
import { PatchProjectSchema } from '@/lib/projectSchema'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { cacheTags } from '@/lib/cacheTags'
import { enforceRateLimit } from '@/lib/rateLimit'

export const runtime = 'nodejs'

interface Params { slug: string }

export const GET = withApi<Params>('projects.show', async (_req, { params }) => {
  const project = await getProjectBySlug(params.slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  return jsonOk({ project })
})

export const PATCH = withApi<Params>('projects.update', async (req, { params, log }) => {
  const user = await requireUser()
  enforceRateLimit(`projects:patch:${user.id}`, 60, 60 * 60 * 1000)

  const project = await getProjectBySlug(params.slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  if (project.owner_id !== user.id) throw errors.forbidden()

  const data = PatchProjectSchema.parse(await readJson(req))
  const updated = await updateProjectBySlug(params.slug, data, user.id)

  revalidateTag(cacheTags.project(params.slug))
  log.info('project_updated', { slug: params.slug })
  return jsonOk({ project: updated })
})

export const DELETE = withApi<Params>('projects.delete', async (_req, { params, log }) => {
  const user = await requireUser()
  enforceRateLimit(`projects:delete:${user.id}`, 30, 60 * 60 * 1000)

  const project = await getProjectBySlug(params.slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  if (project.owner_id !== user.id) throw errors.forbidden()

  await deleteProjectBySlug(params.slug, user.id)
  revalidateTag(cacheTags.project(params.slug))
  log.info('project_deleted', { slug: params.slug })
  return jsonOk()
})
