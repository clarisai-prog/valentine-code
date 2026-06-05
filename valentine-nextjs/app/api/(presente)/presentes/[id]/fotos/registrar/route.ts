import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { getPlano } from '@/lib/presente/planosService'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'

export const runtime = 'nodejs'

// ⚠️ ROTA ÓRFÃ — nenhum componente frontend consome este endpoint atualmente.
// Destinada a registro de fotos já enviadas por presigned URL (upload direto no cliente).
// Mantida para futura migração de estratégia de upload.

const BodySchema = z.object({
  path: z.string().min(1),
  tipo: z.enum(['capa', 'galeria', 'playlist']),
  size: z.number().int().positive().optional(),
  legenda: z.string().max(300).optional(),
})

export const POST = withApi('presentes:fotos:registrar', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  await enforceRateLimitDistributed(`fotos:registrar:${user.id}`, 30, 60 * 1000)
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')

  const body = BodySchema.parse(await req.json())
  const db = supabaseAdmin()

  // Verificar limite de fotos para galeria
  if (body.tipo === 'galeria') {
    const planoTipo = (presente.plano_tipo ?? 1) as 1 | 2 | 3
    const limite = (await getPlano(planoTipo))?.limiteFotos ?? 5

    const { count } = await db
      .from('fotos')
      .select('*', { count: 'exact', head: true })
      .eq('presente_id', id)
      .eq('tipo', 'galeria')

    if ((count ?? 0) >= limite) {
      throw errors.badRequest(`Limite de ${limite} fotos de galeria para este plano`)
    }
  }

  // Para capa/playlist: remove anterior antes de inserir
  if (body.tipo === 'capa' || body.tipo === 'playlist') {
    await db.from('fotos').delete().eq('presente_id', id).eq('tipo', body.tipo)
  }

  const { count: ordemCount } = await db
    .from('fotos')
    .select('*', { count: 'exact', head: true })
    .eq('presente_id', id)
    .eq('tipo', body.tipo)

  const bucketUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/fotos-presentes/${body.path}`

  const { data: foto, error: dbErr } = await db
    .from('fotos')
    .insert({
      presente_id: id,
      url_storage: bucketUrl,
      tipo: body.tipo,
      ordem: ordemCount ?? 0,
      legenda: body.legenda ?? null,
    })
    .select()
    .single()

  if (dbErr) throw errors.internal('Falha ao registrar foto')

  return jsonOk({ foto })
})
