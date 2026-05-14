'use client'

import { useState, useEffect, useCallback } from 'react'

interface AuthState {
  authenticated: boolean
  email: string | null
  slugs: string[]
  loading: boolean
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    authenticated: false,
    email: null,
    slugs: [],
    loading: true,
  })

  const fetchMe = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me')
      const data = await res.json()
      setState({
        authenticated: data.authenticated,
        email: data.email ?? null,
        slugs: data.slugs ?? [],
        loading: false,
      })
    } catch {
      setState({ authenticated: false, email: null, slugs: [], loading: false })
    }
  }, [])

  useEffect(() => { fetchMe() }, [fetchMe])

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (res.ok) {
      setState({ authenticated: true, email: data.email, slugs: data.slugs, loading: false })
      return { success: true }
    }
    return { success: false, error: data.error }
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (res.ok) {
      setState({ authenticated: true, email: data.email, slugs: [], loading: false })
      return { success: true }
    }
    return { success: false, error: data.error }
  }, [])

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setState({ authenticated: false, email: null, slugs: [], loading: false })
  }, [])

  const linkSlug = useCallback(async (slug: string) => {
    await fetch('/api/auth/link-slug', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    }).catch(() => {})
    await fetchMe()
  }, [fetchMe])

  return { ...state, login, register, logout, linkSlug, refresh: fetchMe }
}
