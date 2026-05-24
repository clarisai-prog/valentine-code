'use client'

import { createBrowserClient } from '@supabase/ssr'
import { compressImage, validarArquivo } from '@/lib/imageUtils'

const BUCKET = 'fotos-presentes'

function supabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export type TipoFoto = 'capa' | 'galeria' | 'playlist'

interface UploadResult {
  publicUrl: string
  path: string
}

export function useUploadFoto(presenteId: string) {
  const supabase = supabaseBrowser()

  async function uploadFoto(
    file: File,
    tipo: TipoFoto = 'galeria'
  ): Promise<UploadResult> {
    validarArquivo(file)

    // Comprimir antes de enviar
    const blob = await compressImage(file, { maxWidth: 1920, quality: 0.85 })

    const path = `presentes/${presenteId}/${tipo}/${crypto.randomUUID()}.webp`

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, blob, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      })

    if (error) throw new Error(`Upload falhou: ${error.message}`)

    // Registrar metadados no banco via API (só metadata, não o arquivo)
    const res = await fetch(`/api/presentes/${presenteId}/fotos/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, tipo, size: blob.size }),
    })

    if (!res.ok) {
      // Cleanup: remover arquivo do storage se falhar o registro
      await supabase.storage.from(BUCKET).remove([path]).catch(() => null)
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error ?? 'Falha ao registrar foto')
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
    return { publicUrl: data.publicUrl, path }
  }

  async function deletarFoto(fotoId: string): Promise<void> {
    const res = await fetch(
      `/api/presentes/${presenteId}/fotos?fotoId=${fotoId}`,
      { method: 'DELETE' }
    )
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error ?? 'Falha ao deletar foto')
    }
  }

  return { uploadFoto, deletarFoto }
}
