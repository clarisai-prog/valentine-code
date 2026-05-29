import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })

export const POST = withApi('admin.users.unblock', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  const db = supabaseAdmin()

  const { data: profile } = await db.from('profiles').select('metadata').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  const metadata = (profile.metadata as Record<string, unknown> | null) ?? {}
  if (!metadata.is_banned) {
    return NextResponse.json({ success: true, message: 'Usuário não estava bloqueado' })
  }

  const { error } = await db
    .from('profiles')
    .update({ metadata: { ...metadata, is_banned: false, unbanned_at: new Date().toISOString() } })
    .eq('id', id)

  if (error) throw error

  await logAdminAction(admin.id, 'user_unblock', 'profiles', id)
  log.info('admin.users.unblock', { userId: id, adminId: admin.id })

  return NextResponse.json({ success: true, message: 'Usuário desbloqueado' })
})
