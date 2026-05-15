import { revalidateTag } from 'next/cache'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { getCurrentUser } from '@/lib/auth'
import { generateSlug, generateFreshSlug } from '@/lib/slug'
import { CreateProjectSchema } from '@/lib/projectSchema'
import { createProject } from '@/lib/projectRepository'
import { getProject } from '@/lib/getProject'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/rateLimit'
import { cacheTags } from '@/lib/cacheTags'

export const runtime = 'nodejs'

export const POST = withApi('projects.create', async (req, { ip, log }) => {
  // Atacante anônimo pode criar projetos sem login. Limite combinado:
  //   • 10 por IP/h          — barra spam massivo
  //   • 30 por user.id/h     — usuários legítimos ainda têm folga
  const user = await getCurrentUser()
  enforceRateLimit(`projects:create:ip:${ip}`, 10, 60 * 60 * 1000)
  if (user) enforceRateLimit(`projects:create:user:${user.id}`, 30, 60 * 60 * 1000)

  const parsed = CreateProjectSchema.parse(await readJson(req))

  const ownerId = user?.id ?? null

  for (let attempt = 0; attempt < 3; attempt++) {
    const slug =
      attempt === 0
        ? generateSlug(parsed.senderName, parsed.recipientName)
        : generateFreshSlug(parsed.senderName, parsed.recipientName)
    try {
      const project = await createProject(slug, parsed, ownerId)
      revalidateTag(cacheTags.project(project.slug))
      log.info('project_created', { slug: project.slug, ownerId })
      return jsonOk({ slug: project.slug, project }, { status: 201 })
    } catch (err) {
      // 23505 = unique_violation no Postgres. Outras falhas propagam para 500.
      if ((err as { code?: string }).code === '23505') continue
      throw err
    }
  }

  throw errors.conflict('Não foi possível gerar um slug único. Tente novamente.')
})

export const GET = withApi('projects.read', async (req) => {
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('Parâmetro slug é obrigatório')
  const project = await getProject(slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  return jsonOk({ project })
})
