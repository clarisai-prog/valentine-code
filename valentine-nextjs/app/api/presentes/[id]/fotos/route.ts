import { z } from 'zod'
import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { getPresenteById } from '@/lib/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const runtime = 'nodejs'
export const maxDuration = 30

const MAX_SIZE = 10 * 1024 * 1024
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp'])
const TIPO_LIMITES = { capa: 1, playlist: 1, galeria: 12 }

const QuerySchema = z.object({
  tipo: z.enum(['capa', 'playlist', 'galeria']),
  legenda: z.string().max(300).optional(),
})

export const POST = withApi('presentes:fotos:upload', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')

  const url = new URL(req.url)
  const { tipo, legenda } = QuerySchema.parse({
    tipo: url.searchParams.get('tipo'),
    legenda: url.searchParams.get('legenda') ?? undefined,
  })

  const ctype = req.headers.get('content-type') ?? ''
  if (!ctype.startsWith('multipart/form-data')) throw errors.badRequest('multipart/form-data obrigatório')

  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) throw errors.badRequest('Campo "file" obrigatório')
  if (!ALLOWED.has(file.type)) throw errors.unsupportedMedia(`Tipo não permitido: ${file.type}`)
  if (file.size > MAX_SIZE) throw errors.payloadTooLarge('Imagem deve ter no máximo 10 MB')

  const db = supabaseAdmin()

  // Verifica limite de fotos por tipo
  const { count } = await db
    .from('fotos')
    .select('*', { count: 'exact', head: true })
    .eq('presente_id', id)
    .eq('tipo', tipo)

  const limite = TIPO_LIMITES[tipo]
  if ((count ?? 0) >= limite) {
    // Para capa/playlist: delete-then-insert; para galeria: verifica plano
    if (tipo === 'galeria') {
      const planoLimite = presente.plano_tipo === 1 ? 5 : 12
      if ((count ?? 0) >= planoLimite) {
        throw errors.badRequest(`Limite de ${planoLimite} fotos de galeria para este plano`)
      }
    } else {
      // capa ou playlist_capa: remove foto anterior antes de inserir nova
      await db.from('fotos').delete().eq('presente_id', id).eq('tipo', tipo)
    }
  }

  const bytes = await file.arrayBuffer()
  const ext = file.type.split('/')[1]
  const path = `presentes/${id}/${tipo}/${Date.now()}.${ext}`

  const { error: uploadErr } = await db.storage
    .from('fotos-presentes')
    .upload(path, bytes, { contentType: file.type, upsert: false })

  if (uploadErr) throw errors.upstream('Falha ao fazer upload: ' + uploadErr.message)

  const { data: { publicUrl } } = db.storage.from('fotos-presentes').getPublicUrl(path)

  // Conta fotos existentes para definir ordem
  const { count: ordemCount } = await db
    .from('fotos')
    .select('*', { count: 'exact', head: true })
    .eq('presente_id', id)
    .eq('tipo', tipo)

  const { data: foto, error: dbErr } = await db
    .from('fotos')
    .insert({
      presente_id: id,
      url_storage: publicUrl,
      tipo,
      ordem: ordemCount ?? 0,
      legenda: legenda ?? null,
    })
    .select()
    .single()

  if (dbErr) {
    // Cleanup: remove arquivo do Storage para não ficar órfão
    await db.storage.from('fotos-presentes').remove([path]).catch(() => null)
    throw errors.internal('Falha ao registrar foto')
  }

  return jsonOk({ foto })
})

export const GET = withApi('presentes:fotos:list', async (_req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const { data: fotos } = await supabaseAdmin()
    .from('fotos')
    .select('*')
    .eq('presente_id', id)
    .order('ordem')

  return jsonOk({ fotos: fotos ?? [] })
})

export const DELETE = withApi('presentes:fotos:delete', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()
  if (presente.status_ativo) throw errors.badRequest('Presente já ativado')

  const url = new URL(req.url)
  const fotoId = url.searchParams.get('fotoId')
  if (!fotoId) throw errors.badRequest('fotoId obrigatório')

  await supabaseAdmin().from('fotos').delete().eq('id', fotoId).eq('presente_id', id)

  return jsonOk()
})
