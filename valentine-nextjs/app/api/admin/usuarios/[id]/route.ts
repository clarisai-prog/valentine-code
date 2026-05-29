import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const paramsSchema = z.object({ id: z.string().uuid() })

export const GET = withApi('admin.usuarios.detail', async (_req, { params, log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { id } = paramsSchema.parse(params)

  const { data: profile, error } = await db
    .from('profiles')
    .select('id, email, full_name, telefone, role, nasc_dia_mes, created_at, updated_at')
    .eq('id', id)
    .single()
  if (error || !profile) throw errors.notFound('Usuário não encontrado')

  const presentesRes = await db
    .from('presentes')
    .select('id, link_hash, nome_criador, nome_destinatario, config_universo, status_ativo, created_at')
    .eq('usuario_id', id)
    .order('created_at', { ascending: false })

  if (presentesRes.error) throw presentesRes.error

  log.info('admin.usuarios.detail', { userId: id })
  return jsonOk({
    profile,
    presentes: presentesRes.data ?? [],
  })
})
