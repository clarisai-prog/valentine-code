import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })
const bodySchema = z.object({ notas: z.string().max(2000) })

export const PATCH = withApi('admin.users.notas', async (req, { params, log }) => {
  await requireAdmin()
  const { id } = paramsSchema.parse(params)
  const body = bodySchema.parse(await req.json())

  const db = supabaseAdmin()

  const { data: profile, error: fetchError } = await db.from('profiles').select('metadata').eq('id', id).single()
  if (fetchError || !profile) throw errors.notFound('Usuário não encontrado')

  const metadata = (profile.metadata as Record<string, unknown> | null) ?? {}
  const updatedMetadata = { ...metadata, admin_notes: body.notas }

  const { error } = await db.from('profiles').update({ metadata: updatedMetadata }).eq('id', id)
  if (error) throw error

  log.info('admin.users.notas', { userId: id })

  return NextResponse.json({ success: true })
})
