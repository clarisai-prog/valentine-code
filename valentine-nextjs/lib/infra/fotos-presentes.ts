const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const BUCKET = 'fotos-presentes'

interface TransformOptions {
  width?: number
  height?: number
  quality?: number
  format?: 'origin' | 'avif' | 'webp'
  resize?: 'cover' | 'contain' | 'fill'
}

export function fotoUrl(
  pathOrFullUrl: string,
  opts: TransformOptions = {}
): string {
  if (!pathOrFullUrl) return ''

  // Se for URL completa, extrair o path relativo ao bucket
  let path = pathOrFullUrl
  const bucketPrefix = `/storage/v1/object/public/${BUCKET}/`
  if (path.includes(bucketPrefix)) {
    path = path.split(bucketPrefix)[1]
  }

  const { width, height, quality = 80, format = 'webp', resize = 'cover' } = opts

  const params = new URLSearchParams()
  if (width) params.set('width', String(width))
  if (height) params.set('height', String(height))
  params.set('quality', String(quality))
  params.set('format', format)
  if (width || height) params.set('resize', resize)

  const qs = params.toString()
  const base = `${SUPABASE_URL}/storage/v1/render/image/public/${BUCKET}/${path}`
  return qs ? `${base}?${qs}` : base
}

// Atalhos comuns
export const thumbUrl = (p: string) => fotoUrl(p, { width: 400, height: 400 })
export const heroUrl  = (p: string) => fotoUrl(p, { width: 1200, quality: 85 })
