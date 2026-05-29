import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { sendAdminCustomEmail } from '@/lib/email/email'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { errors } from '@/lib/errors'
import { z } from 'zod'

export const runtime = 'nodejs'

const paramsSchema = z.object({ id: z.string().uuid() })

const bodySchema = z.object({
  subject: z.string().trim().min(1, 'Assunto obrigatório').max(200),
  message: z.string().trim().min(1, 'Mensagem obrigatória').max(5000),
})

export const POST = withApi('admin.users.email', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)
  enforceRateLimit(`admin-email-${admin.id}`, 20, 60_000)

  const { subject, message } = bodySchema.parse(await req.json())

  const db = supabaseAdmin()
  const { data: profile } = await db.from('profiles').select('email').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  await sendAdminCustomEmail({ to: profile.email, subject, message })

  await logAdminAction(admin.id, 'user_email', 'profiles', id, { subject })
  log.info('admin.users.email', { userId: id, adminId: admin.id })

  return NextResponse.json({ success: true, message: 'E-mail enviado' })
})
