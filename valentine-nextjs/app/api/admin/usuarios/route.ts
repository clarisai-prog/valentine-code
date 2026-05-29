import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const querySchema = z.object({
  q: z.string().max(200).optional(),
  page: z.coerce.number().min(1).default(1),
})

export const GET = withApi('admin.usuarios.list', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const params = querySchema.parse(Object.fromEntries(searchParams.entries()))

  const limit = 50
  const offset = (params.page - 1) * limit

  let query = db
    .from('profiles')
    .select('id, email, full_name, role, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  const safeQ = params.q?.replace(/[(),%*\\]/g, '').trim()
  if (safeQ) {
    query = query.or(`email.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%`)
  }

  const { data: profiles, count, error } = await query
  if (error) throw error

  const ids = (profiles ?? []).map((p) => p.id)
  const { data: presenteCounts } = ids.length > 0
    ? await db
        .from('presentes')
        .select('usuario_id')
        .in('usuario_id', ids)
    : { data: [] }

  const countMap = new Map<string, number>()
  for (const p of presenteCounts ?? []) {
    if (p.usuario_id) countMap.set(p.usuario_id, (countMap.get(p.usuario_id) ?? 0) + 1)
  }

  const rows = (profiles ?? []).map((p) => ({
    ...p,
    presenteCount: countMap.get(p.id) ?? 0,
  }))

  log.info('admin.usuarios.list', { count })
  return jsonOk({ data: rows, total: count ?? 0, page: params.page, limit })
})
