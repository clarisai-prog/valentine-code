const MAX_SIZE = 5 * 1024 * 1024 // 5MB
const TIPOS_ACEITOS = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])

// Magic bytes para validação client-side — rejeita arquivos renomeados.
const MAGIC: Record<string, number[][]> = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]],
  'image/heic': [[0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], [0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70]],
  'image/heif': [[0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], [0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70]],
}

async function validarMagic(file: File): Promise<void> {
  const sigs = MAGIC[file.type]
  if (!sigs) return
  const buf = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const ok = sigs.some((sig) => sig.every((byte, i) => buf[i] === byte))
  if (!ok) {
    throw new Error('Conteúdo do arquivo não corresponde ao tipo declarado. Verifique se o arquivo não foi renomeado.')
  }
}

export async function validarArquivo(file: File): Promise<void> {
  if (!TIPOS_ACEITOS.has(file.type)) {
    throw new Error('Formato não suportado. Use JPEG, PNG, WebP ou HEIC.')
  }
  if (file.size > MAX_SIZE) {
    throw new Error('Arquivo muito grande. Máximo 5MB por foto.')
  }
  await validarMagic(file)
}

interface CompressOptions {
  maxWidth?: number
  maxHeight?: number
  quality?: number
}

export async function compressImage(
  file: File,
  opts: CompressOptions = {}
): Promise<Blob> {
  const { maxWidth = 1920, maxHeight = 1920, quality = 0.85 } = opts

  validarArquivo(file)

  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)

      let { width, height } = img
      if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth }
      if (height > maxHeight) { width = Math.round((width * maxHeight) / height); height = maxHeight }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      if (!ctx) { reject(new Error('Canvas não disponível')); return }
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error('Falha na compressão')),
        'image/webp',
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Falha ao carregar imagem'))
    }

    img.src = url
  })
}
