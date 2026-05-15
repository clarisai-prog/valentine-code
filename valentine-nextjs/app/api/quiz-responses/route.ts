import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getProjectBySlug } from '@/lib/projectRepository'
import { QuizResponseSchema } from '@/lib/projectSchema'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/rateLimit'
import { requireUser } from '@/lib/auth'

export const runtime = 'nodejs'

export const POST = withApi('quiz-responses.record', async (req, { ip }) => {
  enforceRateLimit(`quiz:ip:${ip}`, 60, 5 * 60 * 1000)

  const data = QuizResponseSchema.parse(await readJson(req))
  enforceRateLimit(`quiz:slug:${data.slug}`, 50, 5 * 60 * 1000)

  const project = await getProjectBySlug(data.slug)
  if (!project) throw errors.notFound('Projeto não encontrado')

  // upsert: usuário pode mudar a resposta antes de fechar; constraint impede duplicação.
  const upsert = await supabaseAdmin()
    .from('quiz_responses')
    .upsert(
      [
        {
          project_id: project.id,
          question_id: data.questionId,
          emoji: data.emoji ?? null,
          label: data.label ?? null,
        },
      ],
      { onConflict: 'project_id,question_id' },
    )
    .select('*')
    .maybeSingle()

  if (upsert.error) throw upsert.error
  return jsonOk({ response: upsert.data }, { status: 201 })
})

export const GET = withApi('quiz-responses.read', async (req) => {
  const user = await requireUser()
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('slug é obrigatório')

  const project = await getProjectBySlug(slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  if (project.owner_id !== user.id) throw errors.forbidden()

  const result = await supabaseAdmin()
    .from('quiz_responses')
    .select('*')
    .eq('project_id', project.id)
    .order('answered_at', { ascending: true })

  if (result.error) throw result.error
  return jsonOk({ responses: result.data })
})
