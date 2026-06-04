import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

// Troca de plano ANTES de pagar. Depois de pago (status_ativo) só via upgrade
// (fluxo de cobrança do delta — endpoint separado).
const Body = z.object({ plano_tipo: z.number().int().min(1).max(3) })

export const PATCH = withApi('presentes:plano:trocar', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já foi pago — use o upgrade de plano')

  const { plano_tipo } = Body.parse(await req.json())
  const { error } = await supabaseAdmin()
    .from('presentes')
    .update({ plano_tipo: plano_tipo as 1 | 2 | 3 })
    .eq('id', id)
  if (error) throw errors.internal('Falha ao trocar o plano')

  return jsonOk({ plano_tipo })
})
