import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getProfileById } from '@/lib/auth/authRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { profilePatchSchema } from '@/lib/validations'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { readJson } from '@/lib/http'
import type { NextRequest } from 'next/server'

export const runtime = 'nodejs'

export const GET = withApi('auth.profile.get', async (_req: NextRequest, _ctx) => {
  const user = await requireUser()
  const profile = await getProfileById(user.id)
  if (!profile) throw errors.notFound('Perfil não encontrado')
  return jsonOk({ profile })
})

export const PATCH = withApi('auth.profile.patch', async (req: NextRequest, { ip }) => {
  enforceRateLimit(`auth:profile:patch:${ip}`, 20, 60 * 1000)
  const user = await requireUser()

  const body = await readJson(req)
  const data = profilePatchSchema.parse(body)

  if (Object.keys(data).length === 0) throw errors.badRequest('Nenhum campo para atualizar')

  const { data: updated, error } = await supabaseAdmin()
    .from('profiles')
    .update(data)
    .eq('id', user.id)
    .select()
    .single()

  if (error) throw errors.internal('Falha ao atualizar perfil')

  return jsonOk({ profile: updated })
})
