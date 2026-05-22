import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface Params { id: string }

export const GET = withApi<Params>('admin.usuarios.detail', async (_req, { params, log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { data: profile, error } = await db
    .from('profiles')
    .select('*')
    .eq('id', params.id)
    .single()
  if (error || !profile) throw errors.notFound('Usuário não encontrado')

  const [projectsRes, subsRes] = await Promise.all([
    db.from('projects')
      .select('id, slug, sender_name, recipient_name, theme, status, created_at')
      .eq('owner_id', params.id)
      .order('created_at', { ascending: false }),
    db.from('subscriptions')
      .select('id, status, plan_id, current_period_end, created_at')
      .eq('user_id', params.id)
      .order('created_at', { ascending: false }),
  ])

  log.info('admin.usuarios.detail', { userId: params.id })
  return jsonOk({
    profile,
    projects: projectsRes.data ?? [],
    subscriptions: subsRes.data ?? [],
  })
})
