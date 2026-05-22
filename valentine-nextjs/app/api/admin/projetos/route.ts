import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.projetos.list', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const search = searchParams.get('q') ?? ''
  const status = searchParams.get('status') ?? ''
  const theme = searchParams.get('theme') ?? ''
  const page = Math.max(1, Number(searchParams.get('page') ?? 1))
  const limit = 50
  const offset = (page - 1) * limit

  let query = db
    .from('projects')
    .select('id, slug, sender_name, recipient_name, theme, status, created_at, owner_id', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    query = query.or(`sender_name.ilike.%${search}%,recipient_name.ilike.%${search}%,slug.ilike.%${search}%`)
  }
  if (status) query = query.eq('status', status as 'draft' | 'published')
  if (theme) query = query.eq('theme', theme as 'rose' | 'purple' | 'sepia' | 'dark' | 'garden')

  const { data: projects, count, error } = await query
  if (error) throw error

  // Enriquecer com email do owner e flag de aceitação
  const ownerIds = [...new Set((projects ?? []).map((p) => p.owner_id).filter(Boolean))] as string[]
  const projectIds = (projects ?? []).map((p) => p.id)

  const [ownersRes, acceptancesRes] = await Promise.all([
    ownerIds.length > 0
      ? db.from('profiles').select('id, email').in('id', ownerIds)
      : Promise.resolve({ data: [] }),
    projectIds.length > 0
      ? db.from('project_acceptances').select('project_id').in('project_id', projectIds).eq('answer', 'yes')
      : Promise.resolve({ data: [] }),
  ])

  const ownerMap = new Map((ownersRes.data ?? []).map((o) => [o.id, o.email]))
  const acceptedSet = new Set((acceptancesRes.data ?? []).map((a) => a.project_id))

  const rows = (projects ?? []).map((p) => ({
    ...p,
    ownerEmail: p.owner_id ? ownerMap.get(p.owner_id) ?? null : null,
    accepted: acceptedSet.has(p.id),
  }))

  log.info('admin.projetos.list', { count })
  return jsonOk({ data: rows, total: count ?? 0, page, limit })
})
