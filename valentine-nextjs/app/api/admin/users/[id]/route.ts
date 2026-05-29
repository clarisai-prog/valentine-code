import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logAdminAction } from '@/lib/admin/audit'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().uuid() })

const patchSchema = z.object({
  full_name: z.string().max(200).nullable().optional(),
  telefone: z.string().max(40).nullable().optional(),
  role: z.enum(['user', 'admin']).optional(),
})

export const PATCH = withApi('admin.users.update', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)
  enforceRateLimit(`admin-users-update-${admin.id}`, 30, 60_000)

  const body = patchSchema.parse(await req.json())

  // Guarda: admin não pode rebaixar o próprio acesso (evita auto-lockout)
  if (admin.id === id && body.role && body.role !== 'admin') {
    throw errors.badRequest('Não pode rebaixar o próprio acesso de admin')
  }

  const db = supabaseAdmin()
  const { data: profile } = await db
    .from('profiles')
    .select('full_name, telefone, role')
    .eq('id', id)
    .single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  const patch: { full_name?: string | null; telefone?: string | null; role?: 'user' | 'admin' } = {}
  if (body.full_name !== undefined) patch.full_name = body.full_name
  if (body.telefone !== undefined) patch.telefone = body.telefone
  if (body.role !== undefined) patch.role = body.role

  if (Object.keys(patch).length === 0) {
    throw errors.badRequest('Nada para atualizar')
  }

  const { error } = await db.from('profiles').update(patch).eq('id', id)
  if (error) throw error

  await logAdminAction(admin.id, 'user_update', 'profiles', id, { changes: patch, previous: profile })
  log.info('admin.users.update', { userId: id, adminId: admin.id })

  return NextResponse.json({ success: true, message: 'Usuário atualizado' })
})

export const DELETE = withApi('admin.users.delete', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  if (admin.id === id) {
    throw errors.badRequest('Não pode deletar a si mesmo')
  }

  const db = supabaseAdmin()

  const { data: profile } = await db.from('profiles').select('email').eq('id', id).single()
  if (!profile) throw errors.notFound('Usuário não encontrado')

  // Deleta dados relacionados primeiro (cascade manual)
  const { data: userPresentes } = await db.from('presentes').select('id').eq('usuario_id', id)
  const userPresenteIds = (userPresentes ?? []).map((p) => p.id)
  if (userPresenteIds.length > 0) {
    await db.from('pagamentos_presentes').delete().in('presente_id', userPresenteIds)
  }
  await db.from('presentes').delete().eq('usuario_id', id)
  // Nota: auth.users deve ser deletado via trigger ou admin manualmente

  const { error } = await db.from('profiles').delete().eq('id', id)
  if (error) throw error

  // Também remove de auth.users (service role key necessário)
  try {
    await db.auth.admin.deleteUser(id)
  } catch {
    // Pode já ter sido removido; não falha a requisição
  }

  await logAdminAction(admin.id, 'user_delete', 'profiles', id, { email: profile.email })
  log.info('admin.users.delete', { userId: id, adminId: admin.id, email: profile.email })

  return NextResponse.json({ success: true, message: 'Usuário deletado' })
})
