'use client'

import { useState, useCallback } from 'react'

interface UploadResult {
  url: string
  publicId: string
  format: string
  bytes: number
}

interface UseUploadReturn {
  upload: (file: File, folder?: string) => Promise<UploadResult | null>
  uploading: boolean
  progress: number
  error: string | null
  reset: () => void
}

export function useUpload(): UseUploadReturn {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const reset = useCallback(() => {
    setUploading(false)
    setProgress(0)
    setError(null)
  }, [])

  const upload = useCallback(async (file: File, folder = 'valentine'): Promise<UploadResult | null> => {
    setUploading(true)
    setError(null)
    setProgress(10)

    try {
      const form = new FormData()
      form.append('file', file)
      form.append('folder', folder)

      setProgress(30)
      const res = await fetch('/api/upload', { method: 'POST', body: form })
      setProgress(80)

      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Erro no upload')
        return null
      }

      setProgress(100)
      return data as UploadResult
    } catch (err: any) {
      setError(err.message ?? 'Erro de rede')
      return null
    } finally {
      setUploading(false)
    }
  }, [])

  return { upload, uploading, progress, error, reset }
}
