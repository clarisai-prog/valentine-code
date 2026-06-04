import { NextRequest } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { storagePathFromPublicUrl } from '@/lib/astro/skyData'
import { errors } from '@/lib/errors'
import type { Database } from '@/lib/db-types'

export const runtime = 'nodejs'

const BUCKET = 'fotos-presentes'

// Sem guard de status_ativo: o gerenciador de fotos (Galeria) edita/apaga inclusive
// presentes já ativos. Ownership sempre exigida.
async function assertOwner(presenteId: string, userId: string) {
  const presente = await getPresenteById(presenteId)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== userId) throw errors.forbidden()
}

export const DELETE = withApi('presentes:foto:delete', async (_req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id, fotoId } = ctx.params as { id: string; fotoId: string }
  await assertOwner(id, user.id)

  const db = supabaseAdmin()
  const { data: foto } = await db
    .from('fotos')
    .select('url_storage')
    .eq('id', fotoId)
    .eq('presente_id', id)
    .maybeSingle()
  if (!foto) throw errors.notFound('Foto não encontrada')

  const { error: delErr } = await db.from('fotos').delete().eq('id', fotoId).eq('presente_id', id)
  if (delErr) throw errors.internal('Falha ao apagar a foto')

  // Limpa o objeto no Storage (best-effort).
  const path = storagePathFromPublicUrl(foto.url_storage, BUCKET)
  if (path) await db.storage.from(BUCKET).remove([path]).catch(() => {})

  return jsonOk()
})

const PatchSchema = z.object({
  legenda: z.string().max(300).nullable().optional(),
  data_foto: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'data inválida').nullable().optional(),
})

export const PATCH = withApi('presentes:foto:update', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id, fotoId } = ctx.params as { id: string; fotoId: string }
  await assertOwner(id, user.id)

  const body = PatchSchema.parse(await req.json())
  const payload: Partial<Database['public']['Tables']['fotos']['Update']> = {}
  if (body.legenda !== undefined) payload.legenda = body.legenda
  if (body.data_foto !== undefined) payload.data_foto = body.data_foto
  if (Object.keys(payload).length === 0) return jsonOk()

  const { error } = await supabaseAdmin().from('fotos').update(payload).eq('id', fotoId).eq('presente_id', id)
  if (error) throw errors.internal('Falha ao atualizar a foto')

  return jsonOk()
})
