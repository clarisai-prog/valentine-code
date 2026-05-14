'use client'

import { useState, useEffect, useCallback } from 'react'

export interface ProjectSummary {
  slug: string
  project: {
    slug: string
    senderName: string
    recipientName: string
    theme: string
    createdAt: string
    sections: any[]
    media: { photos: string[]; songs: any[] }
  } | null
  analytics: {
    openedAt?: string
    timeSpentSeconds?: number
    completedAt?: string
  } | null
  accepted: boolean
  lovedSongsCount: number
  quizResponsesCount: number
}

const STORAGE_KEY = 'valentine_slugs'

export function useProjects() {
  const [slugs, setSlugs] = useState<string[]>([])
  const [projects, setProjects] = useState<Record<string, ProjectSummary>>({})
  const [loading, setLoading] = useState(false)

  // Carrega slugs do localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setSlugs(JSON.parse(stored))
    } catch {}
  }, [])

  // Busca dados dos projetos sempre que slugs mudar
  useEffect(() => {
    if (!slugs.length) return
    setLoading(true)
    fetch(`/api/dashboard?slugs=${slugs.join(',')}`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setProjects(json.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slugs])

  const addSlug = useCallback((slug: string) => {
    setSlugs((prev) => {
      if (prev.includes(slug)) return prev
      const next = [slug, ...prev]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const removeSlug = useCallback((slug: string) => {
    setSlugs((prev) => {
      const next = prev.filter((s) => s !== slug)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const refresh = useCallback(() => {
    if (!slugs.length) return
    setLoading(true)
    fetch(`/api/dashboard?slugs=${slugs.join(',')}`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setProjects(json.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slugs])

  return {
    slugs,
    projects,
    loading,
    addSlug,
    removeSlug,
    refresh,
  }
}
