'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

export interface ProjectSummary {
  slug: string
  senderName: string
  recipientName: string
  theme: string
  createdAt: string
  media: { photos: string[]; songs: { title: string; artist?: string; url: string }[] }
  accepted: boolean
  lovedSongsCount: number
  quizResponsesCount: number
}

interface DashboardResponse {
  success: true
  data: Record<string, {
    project: {
      id: string
      slug: string
      sender_name: string
      recipient_name: string
      theme: string
      media: ProjectSummary['media']
      created_at: string
    }
    accepted: boolean
    lovedSongsCount: number
    quizResponsesCount: number
  }>
}

export function useProjects() {
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef<AbortController | null>(null)

  const fetchProjects = useCallback(async (silent = false) => {
    // Cancela request anterior se um novo for disparado — evita stale state.
    inFlight.current?.abort()
    const ctl = new AbortController()
    inFlight.current = ctl

    if (silent) setRefreshing(true)
    else setLoading(true)

    try {
      const res = await apiFetch<DashboardResponse>('/api/dashboard', {
        signal: ctl.signal,
        retries: 1,
        timeoutMs: 12_000,
      })
      const list: ProjectSummary[] = Object.values(res.data).map((entry) => ({
        slug: entry.project.slug,
        senderName: entry.project.sender_name,
        recipientName: entry.project.recipient_name,
        theme: entry.project.theme,
        createdAt: entry.project.created_at,
        media: entry.project.media ?? { photos: [], songs: [] },
        accepted: entry.accepted,
        lovedSongsCount: entry.lovedSongsCount,
        quizResponsesCount: entry.quizResponsesCount,
      }))
      setProjects(list)
      setError(null)
    } catch (err) {
      if ((err as ApiClientError).status === 401) {
        setProjects([])
        setError('unauthenticated')
      } else if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message)
      }
    } finally {
      if (silent) setRefreshing(false)
      else setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProjects()
    return () => inFlight.current?.abort()
  }, [fetchProjects])

  return {
    projects,
    loading,
    refreshing,
    error,
    refresh: useCallback(() => fetchProjects(true), [fetchProjects]),
  }
}
