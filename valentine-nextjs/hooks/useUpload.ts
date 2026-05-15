'use client'

import { useState, useCallback } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

interface UploadResult {
  url: string
  path: string
}

interface UseUploadReturn {
  upload: (file: File) => Promise<UploadResult | null>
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

  const upload = useCallback(async (file: File): Promise<UploadResult | null> => {
    setUploading(true)
    setError(null)
    setProgress(15)

    const form = new FormData()
    form.append('file', file)

    try {
      setProgress(40)
      const data = await apiFetch<{ success: true; url: string; path: string }>('/api/upload', {
        method: 'POST',
        body: form,
        timeoutMs: 60_000,
      })
      setProgress(100)
      return { url: data.url, path: data.path }
    } catch (err) {
      const msg = (err as ApiClientError).message ?? 'Erro de rede'
      setError(msg)
      return null
    } finally {
      setUploading(false)
    }
  }, [])

  return { upload, uploading, progress, error, reset }
}
