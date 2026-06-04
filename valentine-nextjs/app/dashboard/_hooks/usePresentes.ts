'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

export interface PresenteSummary {
  id: string
  hash: string
  nomeCriador: string
  nomeDestinatario: string
  universoPrincipal: string
  createdAt: string
  media: { photos: string[]; songs: { title: string; artist?: string; url: string }[] }
  accepted: boolean
  // Onda A — dados do card rico
  statusAtivo: boolean
  planoTipo: 1 | 2 | 3 | null
  expiraEm: string | null
  codigoProtecao: string | null
  fotoCapa: string | null
  totalFotos: number
  totalMusicas: number
  marcaZeroData: string | null
  cidadeEncontro: string | null
  comoConheceram: string | null
  mapaCeuUrl: string | null
  dataEntrega: string | null
  pagamentoId: string | null
  addonJornada: boolean
  addonCeuEstelar: boolean
  addonMomentoFinal: boolean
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
      media: PresenteSummary['media']
      created_at: string
    }
    accepted: boolean
    lovedSongsCount: number
    quizResponsesCount: number
    status_ativo: boolean
    plano_tipo: 1 | 2 | 3 | null
    expira_em: string | null
    codigo_protecao: string | null
    marco_zero_data: string | null
    cidade_encontro: string | null
    como_conheceram: string | null
    mapa_ceu_url: string | null
    data_entrega: string | null
    foto_capa: string | null
    total_fotos: number
    total_musicas: number
    pagamento_id: string | null
    addon_jogo: boolean
    addon_ceu_estelar: boolean
    addon_momento_final: boolean
  }>
}

export function usePresentes() {
  const [presentes, setPresentes] = useState<PresenteSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef<AbortController | null>(null)

  const fetchPresentes = useCallback(async (silent = false) => {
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
      const list: PresenteSummary[] = Object.values(res.data).map((entry) => ({
        id: entry.project.id,
        hash: entry.project.slug,
        nomeCriador: entry.project.sender_name,
        nomeDestinatario: entry.project.recipient_name,
        universoPrincipal: entry.project.theme,
        createdAt: entry.project.created_at,
        media: entry.project.media ?? { photos: [], songs: [] },
        accepted: entry.accepted,
        statusAtivo: entry.status_ativo ?? false,
        planoTipo: entry.plano_tipo ?? null,
        expiraEm: entry.expira_em ?? null,
        codigoProtecao: entry.codigo_protecao ?? null,
        fotoCapa: entry.foto_capa ?? null,
        totalFotos: entry.total_fotos ?? 0,
        totalMusicas: entry.total_musicas ?? 0,
        marcaZeroData: entry.marco_zero_data ?? null,
        cidadeEncontro: entry.cidade_encontro ?? null,
        comoConheceram: entry.como_conheceram ?? null,
        mapaCeuUrl: entry.mapa_ceu_url ?? null,
        dataEntrega: entry.data_entrega ?? null,
        pagamentoId: entry.pagamento_id ?? null,
        addonJornada: entry.addon_jogo ?? false,
        addonCeuEstelar: entry.addon_ceu_estelar ?? false,
        addonMomentoFinal: entry.addon_momento_final ?? false,
      }))
      setPresentes(list)
      setError(null)
    } catch (err) {
      if ((err as ApiClientError).status === 401) {
        setPresentes([])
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
    fetchPresentes()
    return () => inFlight.current?.abort()
  }, [fetchPresentes])

  return {
    presentes,
    loading,
    refreshing,
    error,
    refresh: useCallback(() => fetchPresentes(true), [fetchPresentes]),
  }
}
