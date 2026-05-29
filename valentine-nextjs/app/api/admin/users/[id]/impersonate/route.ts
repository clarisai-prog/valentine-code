import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })

export const POST = withApi('admin.users.impersonate', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  if (admin.id === id) {
    throw errors.badRequest('Não pode impersonar a si mesmo')
  }

  const db = supabaseAdmin()

  const { data: profile } = await db.from('profiles').select('email').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  // Gera token temporário salvo no metadata do admin
  const token = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  const { data: adminProfile } = await db.from('profiles').select('metadata').eq('id', admin.id).single()
  const adminMetadata = (adminProfile?.metadata as Record<string, unknown> | null) ?? {}

  await db
    .from('profiles')
    .update({
      metadata: {
        ...adminMetadata,
        impersonate_token: token,
        impersonate_user_id: id,
        impersonate_expires_at: expiresAt,
      },
    })
    .eq('id', admin.id)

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
