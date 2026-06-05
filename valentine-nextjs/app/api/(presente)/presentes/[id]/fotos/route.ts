import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { getPlano } from '@/lib/presente/planosService'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const ALLOWED_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif'])
const MAGIC_BYTES: Record<string, string> = {
  'image/jpeg': 'ffd8ff',
  'image/png': '89504e47',
  'image/webp': '52494646',
  'image/gif': '47494638',
}

export const POST = withApi('presentes:fotos:upload', async (req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const presente = await getPresenteById(id)
  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const tipo = (req.nextUrl.searchParams.get('tipo') ?? 'galeria') as 'capa' | 'galeria'
  // Galeria gerencia fotos mesmo com o presente ATIVO (edição ao vivo, via dashboard).
  // Capa só antes de ativar (troca a imagem de capa pública do presente).
  if (presente.status_ativo && tipo !== 'galeria') throw errors.badRequest('Presente já ativado')
  const form = await req.formData()
  const file = form.get('file') as File | null
  if (!file) throw errors.badRequest('Arquivo obrigatório')

  if (file.size > 10 * 1024 * 1024) throw errors.badRequest('Arquivo muito grande (máx 10 MB)')

  // Validação de tipo: MIME whitelist + extensão + magic bytes (evita XSS via SVG)
  const fileMime = file.type
  if (!ALLOWED_MIMES.has(fileMime)) throw errors.badRequest('Tipo de arquivo não permitido')
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED_EXTS.has(ext)) throw errors.badRequest('Extensão não permitida')
  const buf = new Uint8Array(await file.arrayBuffer())
  const magicHex = Array.from(buf.slice(0, 4)).map((b) => b.toString(16).padStart(2, '0')).join('')
  if (!magicHex.startsWith(MAGIC_BYTES[fileMime] ?? '')) throw errors.badRequest('Arquivo corrompido ou tipo inválido')

  const db = supabaseAdmin()

  if (tipo === 'galeria') {
    const planoTipo = (presente.plano_tipo ?? 1) as 1 | 2 | 3
    const limite = (await getPlano(planoTipo))?.limiteFotos ?? 5
    const { count } = await db.from('fotos').select('*', { count: 'exact', head: true }).eq('presente_id', id).eq('tipo', 'galeria')
    if ((count ?? 0) >= limite) throw errors.badRequest(`Limite de ${limite} fotos atingido`)
  }

  if (tipo === 'capa') {
    await db.from('fotos').delete().eq('presente_id', id).eq('tipo', 'capa')
  }

  const path = `presentes/${id}/${tipo}/${Date.now()}.${ext}`
  const bucket = 'fotos-presentes'

  const { error: storageErr } = await db.storage.from(bucket).upload(path, buf, {
    contentType: fileMime,
    upsert: false,
  })
  if (storageErr) throw errors.internal('Falha ao enviar foto para o storage')

  const { count: ordemCount } = await db.from('fotos').select('*', { count: 'exact', head: true }).eq('presente_id', id).eq('tipo', tipo)

  const bucketUrl = `${env.SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`

  const { data: foto, error: dbErr } = await db.from('fotos').insert({
    presente_id: id,
    url_storage: bucketUrl,
    tipo,
    ordem: ordemCount ?? 0,
    legenda: null,
  }).select().single()

  if (dbErr) {
    await db.storage.from(bucket).remove([path])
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
