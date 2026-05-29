import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { updateProfileMetadata } from '@/lib/admin/metadata'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.impersonate.consume', async (_req, { log }) => {
  const admin = await requireAdmin()
  const db = supabaseAdmin()

  const { data: profile } = await db
    .from('profiles')
    .select('metadata')
    .eq('id', admin.id)
    .single()

  const metadata = (profile?.metadata as Record<string, unknown> | null) ?? {}
  const token = metadata.impersonate_token as string | undefined
  const userId = metadata.impersonate_user_id as string | undefined
  const expiresAt = metadata.impersonate_expires_at as string | undefined

  if (!token || !userId || !expiresAt) {
    return jsonOk({ active: false })
  }

  if (new Date(expiresAt) < new Date()) {
    // Token expirado — limpar
    await updateProfileMetadata(admin.id, {
      impersonate_token: undefined,
      impersonate_user_id: undefined,
      impersonate_expires_at: undefined,
    })
    return jsonOk({ active: false, expired: true })
  }

  const { data: target } = await db
    .from('profiles')
    .select('email')
    .eq('id', userId)
    .single()

  log.info('admin.impersonate.consume', { adminId: admin.id, userId })

  return jsonOk({
    active: true,
    userId,
    email: target?.email ?? null,
    expiresAt,
  })
})
