'use client'

import { useState, useEffect } from 'react'
import { apiFetch } from '@/lib/apiClient'
// só tipos (elididos no build → não puxa o módulo server-only planosService p/ o client)
import type { Plano, PlanoRecursos, RecursoKey } from '@/lib/presente/planosService'

export interface PlanosData {
  planos: Plano[]
  matriz: Record<number, PlanoRecursos>
  precos: Record<RecursoKey, number>
}

// Catálogo de planos p/ telas client (checkout/drawer/wizard). Apenas exibição —
// o checkout recalcula preço/recursos no servidor (fonte de verdade).
export function usePlanos() {
  const [data, setData] = useState<PlanosData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    apiFetch<PlanosData>('/api/planos', { retries: 1, timeoutMs: 10_000 })
      .then((d) => { if (alive) { setData(d); setError(null) } })
      .catch((e) => { if (alive) setError((e as Error).message) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  return { data, loading, error }
}
