import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.projetos.list', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const search = searchParams.get('q') ?? ''
  const status = searchParams.get('status') ?? ''
  const page = Math.max(1, Number(searchParams.get('page') ?? 1))
  const limit = 50
  const offset = (page - 1) * limit

  let query = db
    .from('presentes')
    .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at, usuario_id', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    query = query.or(`nome_criador.ilike.%${search}%,nome_destinatario.ilike.%${search}%,link_hash.ilike.%${search}%`)
  }
  if (status) {
    const active = status === 'published' || status === 'true'
    query = query.eq('status_ativo', active)
  }

  const { data: presentes, count, error } = await query
  if (error) throw error

  // Enriquecer com email do owner e flag de aceitação
  const ownerIds = [...new Set((presentes ?? []).map((p) => p.usuario_id).filter(Boolean))] as string[]
  const presenteIds = (presentes ?? []).map((p) => p.id)

  const [ownersRes, propostasRes] = await Promise.all([
    ownerIds.length > 0
      ? db.from('profiles').select('id, email').in('id', ownerIds)
      : Promise.resolve({ data: [] }),
    presenteIds.length > 0
      ? db.from('propostas').select('presente_id').in('presente_id', presenteIds).eq('resposta', 'sim')
      : Promise.resolve({ data: [] }),
  ])

  const ownerMap = new Map((ownersRes.data ?? []).map((o) => [o.id, o.email]))
  const acceptedSet = new Set((propostasRes.data ?? []).map((a) => a.presente_id))

  const rows = (presentes ?? []).map((p) => ({
    ...p,
    ownerEmail: p.usuario_id ? ownerMap.get(p.usuario_id) ?? null : null,
    accepted: acceptedSet.has(p.id),
  }))

  log.info('admin.projetos.list', { count })
  return jsonOk({ data: rows, total: count ?? 0, page, limit })
})
