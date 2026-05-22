import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.usuarios.list', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const search = searchParams.get('q') ?? ''
  const page = Math.max(1, Number(searchParams.get('page') ?? 1))
  const limit = 50
  const offset = (page - 1) * limit

  let query = db
    .from('profiles')
    .select('id, email, full_name, role, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`)
  }

  const { data: profiles, count, error } = await query
  if (error) throw error

  // Contar projetos por usuário
  const ids = (profiles ?? []).map((p) => p.id)
  const { data: projectCounts } = ids.length > 0
    ? await db
        .from('projects')
        .select('owner_id')
        .in('owner_id', ids)
    : { data: [] }

  const countMap = new Map<string, number>()
  for (const p of projectCounts ?? []) {
    if (p.owner_id) countMap.set(p.owner_id, (countMap.get(p.owner_id) ?? 0) + 1)
  }

  const rows = (profiles ?? []).map((p) => ({
    ...p,
    projectCount: countMap.get(p.id) ?? 0,
  }))

  log.info('admin.usuarios.list', { count })
  return jsonOk({ data: rows, total: count ?? 0, page, limit })
})
