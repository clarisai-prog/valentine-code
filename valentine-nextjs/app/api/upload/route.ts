import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { rateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const API_KEY    = process.env.CLOUDINARY_API_KEY
const API_SECRET = process.env.CLOUDINARY_API_SECRET

const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg',
]
const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

export async function POST(req: NextRequest) {
  // Rate limit: 20 uploads por IP por hora — protege cota Cloudinary
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const rl = rateLimit(`upload:${ip}`, 20, 60 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Limite de uploads atingido. Tente novamente em 1 hora.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
    )
  }

  try {
    if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
      return NextResponse.json(
        { error: 'Cloudinary não configurado. Adicione as vars no .env.local' },
        { status: 501 }
      )
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Arquivo obrigatório' }, { status: 400 })
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Tipo de arquivo não permitido: ${file.type}` },
        { status: 415 }
      )
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'Arquivo excede o limite de 10MB' },
        { status: 413 }
      )
    }

    const timestamp = Math.round(Date.now() / 1000)
    const folder = 'valentine'
    const toSign = `folder=${folder}&timestamp=${timestamp}${API_SECRET}`
    const hashBuffer = await crypto.subtle.digest(
      'SHA-1',
      new TextEncoder().encode(toSign)
    )
    const signature = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0')).join('')

    const uploadForm = new FormData()
    uploadForm.append('file', file)
    uploadForm.append('api_key', API_KEY)
    uploadForm.append('timestamp', String(timestamp))
    uploadForm.append('signature', signature)
    uploadForm.append('folder', folder)

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
      { method: 'POST', body: uploadForm }
    )

    if (!res.ok) {
      const err = await res.json()
      logger.error('upload', 'Cloudinary error', JSON.stringify(err))
      return NextResponse.json({ error: 'Falha no upload', details: err }, { status: 502 })
    }

    const data = await res.json()
    logger.info('upload', `Upload OK: ${data.secure_url}`)
    return NextResponse.json({ success: true, url: data.secure_url, publicId: data.public_id })
  } catch (err: any) {
    logger.error('upload', 'Erro interno', err.message)
    return NextResponse.json({ error: 'Erro interno', details: err.message }, { status: 500 })
  }
}
