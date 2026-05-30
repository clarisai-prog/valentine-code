'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, Loader2, ShieldCheck } from 'lucide-react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

interface Props {
  presenteId: string
  jaAprovado: boolean
  statusAtivo: boolean
  aprovadoEm: string | null
}

interface AprovarResp {
  previewAprovadoEm: string
  jaEstavaAprovado: boolean
  ativadoAgora: boolean
}

function fmtDataHora(iso: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function ApproveButton({ presenteId, jaAprovado, statusAtivo, aprovadoEm }: Props) {
  const router = useRouter()
  const [aprovado, setAprovado] = useState(jaAprovado)
  const [aprovadoQuando, setAprovadoQuando] = useState<string | null>(aprovadoEm)
  const [publicado, setPublicado] = useState(statusAtivo)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAprovar() {
    setLoading(true)
    setError(null)
    try {
      const res = await apiFetch<AprovarResp>(`/api/presentes/${presenteId}/aprovar-preview`, {
        method: 'POST',
      })
      setAprovado(true)
      setAprovadoQuando(res.previewAprovadoEm)
      if (res.ativadoAgora) setPublicado(true)
      router.refresh()
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Não foi possível aprovar. Tente novamente.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (aprovado) {
    const quando = fmtDataHora(aprovadoQuando)
    return (
      <div
        className="rounded-2xl p-5 text-center space-y-2"
        style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
      >
        <ShieldCheck size={26} className="mx-auto" style={{ color: 'var(--wiz-rose)' }} />
        <p className="font-semibold text-sm">Preview aprovado{quando ? ` em ${quando}` : ''}.</p>
        <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
          {publicado
            ? 'Seu presente está publicado e pronto para ser enviado.'
            : 'Assim que o pagamento for confirmado, ele vai ao ar automaticamente.'}
        </p>
        <Link
          href="/dashboard"
          className="inline-block mt-1 px-4 py-2 rounded-xl text-xs font-semibold text-white transition hover:opacity-90"
          style={{ backgroundColor: 'var(--wiz-rose)' }}
        >
          Voltar ao painel
        </Link>
      </div>
    )
  }

  return (
    <div className="text-center">
      {error && (
        <p className="text-sm mb-2" style={{ color: '#C94A4A' }}>
          {error}
        </p>
      )}
      <button
        onClick={handleAprovar}
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm text-white transition hover:opacity-90 disabled:opacity-50"
        style={{ backgroundColor: 'var(--wiz-rose)' }}
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
        {loading ? 'Aprovando…' : 'Aprovar e liberar publicação'}
      </button>
      <p className="text-xs mt-2" style={{ color: 'var(--wiz-muted)' }}>
        {statusAtivo
          ? 'Seu presente já está ativo; a aprovação fica registrada.'
          : 'A publicação acontece quando o pagamento estiver confirmado e o preview aprovado.'}
      </p>
    </div>
  )
}
