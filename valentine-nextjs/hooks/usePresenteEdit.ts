'use client'

import { useState, useCallback } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

type Marco = {
  data_marco: string
  titulo_evento: string
  icone?: string
  ordem?: number
}

type Conquista = {
  titulo_conquista: string
  icone_url?: string | null
  is_personalizada?: boolean
}

export type EditableFields = {
  carta_texto?: string
  carta_abertura_texto?: string
  carta_final_texto?: string
  carta_final_assinatura?: string
  carta_assinatura?: string
  linha_tempo?: Marco[]
  conquistas?: Conquista[]
}

export function usePresenteEdit(presenteId: string) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const save = useCallback(async (fields: EditableFields) => {
    setSaving(true)
    setError(null)
    setSuccess(false)
    try {
      await apiFetch(`/api/presentes/${encodeURIComponent(presenteId)}/personalizar`, {
        method: 'PATCH',
        body: fields,
      })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError((err as ApiClientError).message ?? 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }, [presenteId])

  return { save, saving, error, success }
}
