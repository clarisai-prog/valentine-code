'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

interface AuthState {
  authenticated: boolean
  email: string | null
  loading: boolean
  error: string | null
}

interface MeResponse {
  authenticated: boolean
  email?: string | null
  id?: string
}

interface LoginResponse {
  success: true
  email: string
  id: string
}

interface RegisterResponse {
  success: true
  email: string
}

const INITIAL: AuthState = {
  authenticated: false,
  email: null,
  loading: true,
  error: null,
}

export function useAuth() {
  const [state, setState] = useState<AuthState>(INITIAL)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const fetchMe = useCallback(async (signal?: AbortSignal) => {
    try {
      const data = await apiFetch<MeResponse>('/api/auth/me', { signal, timeoutMs: 8000 })
      if (!mounted.current) return
      setState({
        authenticated: !!data.authenticated,
        email: data.email ?? null,
        loading: false,
        error: null,
      })
    } catch (err) {
      if (!mounted.current) return
      if ((err as ApiClientError).status === 401) {
        setState({ authenticated: false, email: null, loading: false, error: null })
      } else {
        setState((s) => ({ ...s, loading: false, error: (err as Error).message }))
      }
    }
  }, [])

  useEffect(() => {
    const ctl = new AbortController()
    fetchMe(ctl.signal)
    return () => ctl.abort()
  }, [fetchMe])

  const login = useCallback(async (email: string, password: string, turnstileToken?: string) => {
    try {
      const data = await apiFetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: { email, password, turnstileToken },
      })
      setState({ authenticated: true, email: data.email, loading: false, error: null })
      return { success: true as const, email: data.email }
    } catch (err) {
      const e = err as ApiClientError
      return { success: false as const, error: e.message ?? 'Erro', code: e.code }
    }
  }, [])

  const register = useCallback(async (
    email: string,
    password: string,
    extra?: { full_name?: string; telefone?: string; nasc_dia_mes?: string; turnstileToken?: string }
  ) => {
    try {
      const data = await apiFetch<RegisterResponse>('/api/auth/register', {
        method: 'POST',
        body: { email, password, ...extra },
      })
      setState({ authenticated: true, email: data.email, loading: false, error: null })
      return { success: true as const, email: data.email }
    } catch (err) {
      const e = err as ApiClientError
      return { success: false as const, error: e.message ?? 'Erro', code: e.code }
    }
  }, [])

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => null)
    setState({ authenticated: false, email: null, loading: false, error: null })
  }, [])

  const linkSlug = useCallback(
    async (slug: string) => {
      try {
        await apiFetch('/api/auth/link-slug', { method: 'POST', body: { slug } })
        await fetchMe()
        return { success: true as const }
      } catch (err) {
        return { success: false as const, error: (err as ApiClientError).message ?? 'Erro' }
      }
    },
    [fetchMe],
  )

  return { ...state, login, register, logout, linkSlug, refresh: fetchMe }
}
