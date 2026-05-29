import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { sendPasswordReset } from '@/lib/email/email'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { errors } from '@/lib/errors'
import { env } from '@/lib/env'
import { z } from 'zod'

export const runtime = 'nodejs'

const paramsSchema = z.object({ id: z.string().uuid() })

export const POST = withApi('admin.users.reset-password', async (_req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)
  enforceRateLimit(`admin-reset-pwd-${admin.id}`, 10, 60_000)

  const db = supabaseAdmin()
  const { data: profile } = await db.from('profiles').select('email').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  // Gera link de recuperação via Supabase Auth e dispara via Resend (e-mail da marca)
  const { data, error } = await db.auth.admin.generateLink({
    type: 'recovery',
    email: profile.email,
    options: { redirectTo: `${env.NEXT_PUBLIC_BASE_URL}/auth/redefinir-senha` },
  })
  if (error || !data?.properties?.action_link) {
    throw new Error(error?.message ?? 'Falha ao gerar link de recuperação')
  }

  await sendPasswordReset({ email: profile.email, actionLink: data.properties.action_link })

  await logAdminAction(admin.id, 'user_reset_password', 'profiles', id, {})
  log.info('admin.users.reset-password', { userId: id, adminId: admin.id })

  return NextResponse.json({ success: true, message: 'E-mail de redefinição enviado' })
})
