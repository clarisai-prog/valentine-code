import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { updateProfileMetadata } from '@/lib/admin/metadata'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })

export const POST = withApi('admin.users.impersonate', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  if (admin.id === id) {
    throw errors.badRequest('Não pode impersonar a si mesmo')
  }

  enforceRateLimit(`admin-impersonate-${admin.id}`, 5, 60_000)

  const db = supabaseAdmin()

  const { data: profile } = await db.from('profiles').select('email').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  const token = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  await updateProfileMetadata(admin.id, {
    impersonate_token: token,
    impersonate_user_id: id,
    impersonate_expires_at: expiresAt,
  })

  await logAdminAction(admin.id, 'user_impersonate', 'profiles', id, { expiresAt })
  log.info('admin.users.impersonate', { userId: id, adminId: admin.id })

  return NextResponse.json({
    success: true,
    token,
    userId: id,
    email: profile.email,
    expiresAt,
    message: 'Token gerado. Redirecione para /dashboard?impersonate_token=xxx para acessar como este usuário.',
  })
})
