import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { updateProfileMetadata } from '@/lib/admin/metadata'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })
const bodySchema = z.object({ notas: z.string().max(2000) })

export const PATCH = withApi('admin.users.notas', async (req, { params, log }) => {
  await requireAdmin()
  const { id } = paramsSchema.parse(params)
  const body = bodySchema.parse(await req.json())

  await updateProfileMetadata(id, { admin_notes: body.notas })

  await logAdminAction((await requireAdmin()).id, 'user_notas', 'profiles', id, {
    notas_length: body.notas.length,
  })

  log.info('admin.users.notas', { userId: id })

  return NextResponse.json({ success: true })
})
