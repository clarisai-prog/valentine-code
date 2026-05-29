import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { updateProfileMetadata } from '@/lib/admin/metadata'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })

export const POST = withApi('admin.users.unblock', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  if (admin.id === id) {
    throw errors.badRequest('Não pode desbloquear a si mesmo')
  }

  const db = supabaseAdmin()

  const { data: profile } = await db.from('profiles').select('metadata').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  const metadata = (profile.metadata as Record<string, unknown> | null) ?? {}
  if (!metadata.is_banned) {
    return NextResponse.json({ success: true, message: 'Usuário não estava bloqueado' })
  }

  await updateProfileMetadata(id, {
    is_banned: false,
    unbanned_at: new Date().toISOString(),
  })

  await logAdminAction(admin.id, 'user_unblock', 'profiles', id)
  log.info('admin.users.unblock', { userId: id, adminId: admin.id })

  return NextResponse.json({ success: true, message: 'Usuário desbloqueado' })
})
