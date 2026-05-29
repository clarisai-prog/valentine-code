import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })

export const POST = withApi('admin.users.block', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  if (admin.id === id) {
    throw errors.badRequest('Não pode bloquear a si mesmo')
  }

  const db = supabaseAdmin()

  const { data: profile } = await db.from('profiles').select('metadata').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  const metadata = (profile.metadata as Record<string, unknown> | null) ?? {}
  if (metadata.is_banned) {
    return NextResponse.json({ success: true, message: 'Usuário já está bloqueado' })
  }

  const { error } = await db
    .from('profiles')
    .update({ metadata: { ...metadata, is_banned: true, banned_at: new Date().toISOString() } })
    .eq('id', id)

  if (error) throw error

  await logAdminAction(admin.id, 'user_block', 'profiles', id, { previous: metadata.is_banned })
  log.info('admin.users.block', { userId: id, adminId: admin.id })

  return NextResponse.json({ success: true, message: 'Usuário bloqueado' })
})
