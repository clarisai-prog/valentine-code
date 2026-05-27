'use client'

import { useState, useEffect } from 'react'

export interface ProfileData {
  fullName: string | null
  nascDiaMes: string | null
  telefone: string | null
  email: string | null
}

interface UseProfileReturn extends ProfileData {
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useProfile(): UseProfileReturn {
  const [data, setData] = useState<ProfileData>({
    fullName: null,
    nascDiaMes: null,
    telefone: null,
    email: null,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchProfile(signal?: AbortSignal) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/auth/profile', { signal })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao buscar perfil')

      const p = json.profile
      setData({
        fullName: p.full_name ?? null,
        nascDiaMes: p.nasc_dia_mes ?? null,
        telefone: p.telefone ?? null,
        email: p.email ?? null,
      })
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let mounted = true
    const controller = new AbortController()

    async function load() {
      if (!mounted) return
      try {
        const res = await fetch('/api/auth/profile', { signal: controller.signal })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error ?? 'Erro ao buscar perfil')

        const p = json.profile
        if (mounted) {
          setData({
            fullName: p.full_name ?? null,
            nascDiaMes: p.nasc_dia_mes ?? null,
            telefone: p.telefone ?? null,
            email: p.email ?? null,
          })
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
        if (mounted) setError(err instanceof Error ? err.message : 'Erro desconhecido')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()

    return () => {
      mounted = false
      controller.abort()
    }
  }, [])

  return { ...data, loading, error, refetch: () => fetchProfile() }
}
