'use client'

import { useState, useEffect } from 'react'

interface PagamentoHistorico {
  id: string
  presente_id: string
  tipo: string
  transacao_id: string | null
  valor: number
  metodo: string | null
  status: string
  created_at: string
}

interface Props {
  presenteId: string
}

const STATUS_COLORS: Record<string, string> = {
  pendente: 'bg-yellow-500/20 text-yellow-300',
  aprovado: 'bg-green-500/20 text-green-300',
  falhou: 'bg-red-500/20 text-red-300',
  cancelado: 'bg-gray-500/20 text-gray-300',
  reembolsado: 'bg-purple-500/20 text-purple-300',
}

export default function DashboardPagamentoHistorico({ presenteId }: Props) {
  const [historico, setHistorico] = useState<PagamentoHistorico[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const ctl = new AbortController()
    async function fetchHistorico() {
      try {
        const res = await fetch(`/api/pagamentos/presente/${presenteId}`, { signal: ctl.signal })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error ?? 'Erro ao carregar histórico')
        setHistorico(json.data ?? [])
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        setError(err instanceof Error ? err.message : 'Erro ao carregar')
      } finally {
        setLoading(false)
      }
    }
    fetchHistorico()
    return () => ctl.abort()
  }, [presenteId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl px-4 py-3 text-sm" style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}>
        <p className="text-red-700">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {historico.length === 0 && (
        <p className="text-sm text-center py-6" style={{ color: 'var(--wiz-muted)' }}>
          Nenhum pagamento encontrado para este presente.
        </p>
      )}

      {historico.map((p) => (
        <div
          key={p.id}
          className="rounded-xl p-4 space-y-2"
          style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
              R$ {Number(p.valor).toFixed(2)}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${STATUS_COLORS[p.status] ?? 'bg-white/10 text-white/40'}`}>
              {p.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span style={{ color: 'var(--wiz-muted)' }}>Método: </span>
              <span style={{ color: 'var(--wiz-text)' }}>{p.metodo ?? '—'}</span>
            </div>
            <div>
              <span style={{ color: 'var(--wiz-muted)' }}>Data: </span>
              <span style={{ color: 'var(--wiz-text)' }}>{new Date(p.created_at).toLocaleDateString('pt-BR')}</span>
            </div>
            {p.transacao_id && (
              <div className="col-span-2">
                <span style={{ color: 'var(--wiz-muted)' }}>Order ID: </span>
                <span className="font-mono" style={{ color: 'var(--wiz-text)' }}>{p.transacao_id}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
