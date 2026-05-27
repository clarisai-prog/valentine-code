import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.pagamentos.webhooks.list', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, Number(searchParams.get('page') ?? 1))
  const limit = 50
  const offset = (page - 1) * limit

  const { data: notifications, count, error } = await db
    .from('processed_notifications' as any)
    .select('id, notification_id, processed_at', { count: 'exact' })
    .order('processed_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw error

  log.info('admin.pagamentos.webhooks.list', { count })
  return jsonOk({
    data: notifications ?? [],
    total: count ?? 0,
    page,
    limit,
  })
})
