import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

const CLOUD = process.env.CLOUDINARY_CLOUD_NAME
const API_KEY = process.env.CLOUDINARY_API_KEY
const API_SECRET = process.env.CLOUDINARY_API_SECRET

export async function POST(req: NextRequest) {
  try {
    if (!CLOUD || !API_KEY || !API_SECRET) {
      return NextResponse.json(
        { error: 'Cloudinary não configurado. Adicione as vars no .env.local' },
        { status: 501 }
      )
    }

    const form = await req.formData()
    const file = form.get('file') as File | null
    const folder = (form.get('folder') as string) || 'valentine'

    if (!file) {
      return NextResponse.json({ error: 'Arquivo não encontrado no form' }, { status: 400 })
    }

    const MAX_MB = 10
    if (file.size > MAX_MB * 1024 * 1024) {
      return NextResponse.json({ error: `Arquivo excede ${MAX_MB}MB` }, { status: 413 })
    }

    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/mp4']
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ error: 'Tipo de arquivo não permitido' }, { status: 415 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString('base64')
    const dataUri = `data:${file.type};base64,${base64}`

    const ts = Math.round(Date.now() / 1000)
    const params: Record<string, string> = {
      folder,
      timestamp: String(ts),
    }
    const sigString =
      Object.entries(params)
        .sort()
        .map(([k, v]) => `${k}=${v}`)
        .join('&') + API_SECRET

    const hashBuffer = await crypto.subtle.digest(
      'SHA-1',
      new TextEncoder().encode(sigString)
    )
    const signature = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')

    const uploadForm = new FormData()
    uploadForm.append('file', dataUri)
    uploadForm.append('api_key', API_KEY)
    uploadForm.append('timestamp', String(ts))
    uploadForm.append('signature', signature)
    uploadForm.append('folder', folder)

    const resourceType = file.type.startsWith('audio') ? 'video' : 'image'
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD}/${resourceType}/upload`,
      { method: 'POST', body: uploadForm }
    )

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      logger.error('upload', 'Cloudinary error', err)
      return NextResponse.json({ error: 'Falha no upload', details: err }, { status: 502 })
    }

    const data = await res.json()
    logger.info('upload', `Uploaded: ${data.public_id}`)

    return NextResponse.json({
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
      format: data.format,
      bytes: data.bytes,
    })
  } catch (error: any) {
    logger.error('upload', 'Erro inesperado', error.message)
    return NextResponse.json({ error: 'Erro interno', details: error.message }, { status: 500 })
  }
}
