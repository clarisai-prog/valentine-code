import { z } from 'zod'
import { revalidateTag } from 'next/cache'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { readJson } from '@/lib/http'
import { errors } from '@/lib/errors'
import { cacheTags } from '@/lib/cacheTags'
import { enforceRateLimit } from '@/lib/rateLimit'

export const runtime = 'nodejs'

const Schema = z.object({ slug: z.string().min(1).max(80) })

export const POST = withApi('auth.link-slug', async (req, { log }) => {
  const user = await requireUser()
  enforceRateLimit(`auth:link:${user.id}`, 30, 60 * 60 * 1000)

  const { slug } = Schema.parse(await readJson(req))
  const db = supabaseAdmin()

  // Atomic claim: só atualiza se ainda não tem dono. Evita race entre duas claims.
  const update = await db
    .from('projects')
    .update({ owner_id: user.id })
    .eq('slug', slug)
    .is('owner_id', null)
    .select('id, owner_id')
    .maybeSingle()

  if (update.error) {
    log.error('link_slug_failed', { msg: update.error.message })
    throw errors.internal()
  }

  if (!update.data) {
    // Pode ser: slug inexistente OU já vinculado a alguém.
    const check = await db.from('projects').select('id, owner_id').eq('slug', slug).maybeSingle()
    if (!check.data) throw errors.notFound('Projeto não encontrado')
    if (check.data.owner_id === user.id) {
      // Já era seu — idempotente, sucesso.
      return jsonOk()
    }
    throw errors.conflict('Projeto já vinculado a outro usuário')
  }

  revalidateTag(cacheTags.project(slug))
  log.info('link_slug_ok', { userId: user.id, slug })
  return jsonOk()
})
