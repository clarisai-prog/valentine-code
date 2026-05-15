import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getProjectBySlug } from '@/lib/projectRepository'
import { LovedSongSchema } from '@/lib/projectSchema'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/rateLimit'
import { requireUser } from '@/lib/auth'

export const runtime = 'nodejs'

export const POST = withApi('loved-songs.record', async (req, { ip }) => {
  enforceRateLimit(`loved:ip:${ip}`, 60, 5 * 60 * 1000)

  const data = LovedSongSchema.parse(await readJson(req))
  enforceRateLimit(`loved:slug:${data.slug}`, 50, 5 * 60 * 1000)

  const project = await getProjectBySlug(data.slug)
  if (!project) throw errors.notFound('Projeto não encontrado')

  // Constraint unique (project_id, song_index) → idempotente por toggle do coração.
  const insert = await supabaseAdmin()
    .from('loved_songs')
    .insert([{ project_id: project.id, song_index: data.songIndex, song_title: data.songTitle }])
    .select('*')
    .maybeSingle()

  if (insert.error) {
    if (insert.error.code === '23505') {
      return jsonOk({ alreadyLoved: true })
    }
    throw insert.error
  }

  return jsonOk({ loved: insert.data }, { status: 201 })
})

export const GET = withApi('loved-songs.read', async (req) => {
  const user = await requireUser()
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('slug é obrigatório')

  const project = await getProjectBySlug(slug)
  if (!project) throw errors.notFound('Projeto não encontrado')
  if (project.owner_id !== user.id) throw errors.forbidden()

  const result = await supabaseAdmin()
    .from('loved_songs')
    .select('*')
    .eq('project_id', project.id)
    .order('loved_at', { ascending: false })

  if (result.error) throw result.error
  return jsonOk({ songs: result.data })
})
