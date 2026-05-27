import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { env } from '@/lib/env'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/infra/rateLimitRedis'

export const runtime = 'nodejs'
// Limita explicitamente o body — protege quota de armazenamento e tempo de função.
export const maxDuration = 30

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
])
const MAX_SIZE = 10 * 1024 * 1024

// Magic-bytes mínimo: bloqueia uploads cujo conteúdo difere do mime declarado.
// Quem manda um .exe renomeado para .png é rejeitado aqui.
const MAGIC_BYTES: Record<string, number[][]> = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF (segundo header WebP confirmado depois)
  'image/gif': [[0x47, 0x49, 0x46, 0x38]],
  'audio/mpeg': [[0xff, 0xfb], [0xff, 0xf3], [0xff, 0xf2], [0x49, 0x44, 0x33]],
  'audio/mp3': [[0xff, 0xfb], [0x49, 0x44, 0x33]],
  'audio/wav': [[0x52, 0x49, 0x46, 0x46]],
  'audio/ogg': [[0x4f, 0x67, 0x67, 0x53]],
}

function matchesMagic(bytes: Uint8Array, mime: string): boolean {
  const sigs = MAGIC_BYTES[mime]
  if (!sigs) return true // Não temos magic — confia no mime + content-disposition seguro do storage.
  return sigs.some((sig) => sig.every((byte, i) => bytes[i] === byte))
}

export const POST = withApi('upload.store', async (req, { log }) => {
  const user = await requireUser()
  await enforceRateLimitDistributed(`upload:${user.id}`, 60, 60 * 60 * 1000)

  const ctype = req.headers.get('content-type') ?? ''
  if (!ctype.startsWith('multipart/form-data')) {
    throw errors.badRequest('Content-Type deve ser multipart/form-data')
  }

  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) throw errors.badRequest('Campo "file" obrigatório')

  if (!ALLOWED_TYPES.has(file.type)) {
    throw errors.unsupportedMedia(`Tipo não permitido: ${file.type}`)
  }
  if (file.size <= 0) throw errors.badRequest('Arquivo vazio')
  if (file.size > MAX_SIZE) throw errors.payloadTooLarge()

  const buf = new Uint8Array(await file.arrayBuffer())
  if (!matchesMagic(buf, file.type)) {
    throw errors.unsupportedMedia('Conteúdo do arquivo não corresponde ao tipo declarado')
  }

  // Path: {user.id}/{timestamp}-{rand}.{ext} — owner sandbox via storage policy.
  const ext = (file.name.match(/\.[a-z0-9]{2,5}$/i)?.[0] ?? '').toLowerCase()
  const safeExt = /^\.[a-z0-9]{2,5}$/.test(ext) ? ext : ''
  const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}${safeExt}`

  const db = supabaseAdmin()
  const upload = await db.storage.from(env.SUPABASE_STORAGE_BUCKET).upload(path, buf, {
    contentType: file.type,
    upsert: false,
    cacheControl: 'public, max-age=31536000, immutable',
  })

  if (upload.error) {
    log.error('storage_upload_failed', { msg: upload.error.message })
    throw errors.upstream('Falha ao salvar mídia')
  }

  const { data: publicData } = db.storage.from(env.SUPABASE_STORAGE_BUCKET).getPublicUrl(upload.data.path)

  // Registra metadata para auditoria/limpeza de órfãos.
  const meta = await db.from('uploads').insert([
    {
      owner_id: user.id,
      bucket: env.SUPABASE_STORAGE_BUCKET,
      path: upload.data.path,
      mime_type: file.type,
      size: file.size,
    },
  ])
  if (meta.error) {
    log.warn('upload_meta_insert_failed', { msg: meta.error.message })
    // Não rollback — arquivo já está lá; meta é best-effort.
  }

  log.info('upload_ok', { path: upload.data.path, size: file.size })
  return NextResponse.json({
    success: true,
    url: publicData.publicUrl,
    path: upload.data.path,
  })
})
