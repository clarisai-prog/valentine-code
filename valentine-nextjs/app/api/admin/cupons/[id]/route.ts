import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'

const UpdateSchema = z
  .object({
    descricao: z.string().max(200).nullable().optional(),
    tipo: z.enum(['percentual', 'fixo']).optional(),
    valor: z.number().positive().optional(),
    minimo_compra: z.number().min(0).optional(),
    limite_global: z.number().int().min(-1).optional(),
    limite_por_usuario: z.number().int().min(-1).optional(),
    valido_de: z.string().optional(),
    valido_ate: z.string().nullable().optional(),
    planos_validos: z.array(z.string()).optional(),
    ativo: z.boolean().optional(),
  })
  .refine((c) => !(c.tipo === 'percentual' && typeof c.valor === 'number' && c.valor > 100), {
    message: 'cupom percentual deve ser entre 0 e 100',
    path: ['valor'],
  })

export const PATCH = withApi('admin-cupons-update', async (req: NextRequest, ctx) => {
  await requireAdmin()
  const { id } = ctx.params as { id: string }
  const body = UpdateSchema.parse(await req.json())
  if (Object.keys(body).length === 0) return jsonOk({ noop: true })
  const { error } = await supabaseAdmin().from('cupons').update(body).eq('id', id)
  if (error) throw errors.internal(error.message)
  return jsonOk({ saved: true })
})

// Apaga se nunca foi usado; senão DESATIVA (uso_cupons tem FK restrict + histórico).
export const DELETE = withApi('admin-cupons-delete', async (_req: NextRequest, ctx) => {
  await requireAdmin()
  const { id } = ctx.params as { id: string }
  const db = supabaseAdmin()
  const { count } = await db.from('uso_cupons').select('*', { count: 'exact', head: true }).eq('cupom_id', id)
  if ((count ?? 0) > 0) {
    const { error } = await db.from('cupons').update({ ativo: false }).eq('id', id)
    if (error) throw errors.internal(error.message)
    return jsonOk({ deactivated: true })
  }
  const { error } = await db.from('cupons').delete().eq('id', id)
  if (error) throw errors.internal(error.message)
  return jsonOk({ deleted: true })
})
