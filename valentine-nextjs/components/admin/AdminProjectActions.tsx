'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  projectId: string
  currentStatus: string
}

async function mensagemDeErro(res: Response): Promise<string> {
  try {
    const data = await res.clone().json()
    const msg = data?.error?.message ?? data?.message ?? data?.error
    if (typeof msg === 'string' && msg) return msg
  } catch {
    /* corpo não-JSON */
  }
  return `Falha na operação (HTTP ${res.status})`
}

export default function AdminProjectActions({ projectId, currentStatus }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const toggleStatus = async () => {
    setLoading(true)
    setError(null)
    // A API espera { status_ativo: boolean } (.strict()). Mandar { status }
    // fazia o Zod rejeitar e a publicação falhar em silêncio.
    const novoStatusAtivo = currentStatus !== 'published'
    try {
      const res = await fetch(`/api/admin/projetos/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status_ativo: novoStatusAtivo }),
      })
      if (!res.ok) throw new Error(await mensagemDeErro(res))
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao publicar')
    } finally {
      setLoading(false)
    }
  }

  const deleteProject = async () => {
    if (!confirm) { setConfirm(true); return }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/projetos/${projectId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await mensagemDeErro(res))
      router.push('/admin/projetos')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao excluir')
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <button
          onClick={toggleStatus}
          disabled={loading}
          className="px-3 py-1.5 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-lg text-[var(--color-text-variant)] hover:text-[var(--color-text)] hover:bg-[var(--glass-bg-mid)] transition-colors disabled:opacity-40"
        >
          {currentStatus === 'published' ? 'Despublicar' : 'Publicar'}
        </button>
        <button
          onClick={deleteProject}
          disabled={loading}
          className={`px-3 py-1.5 text-xs rounded-lg transition-colors disabled:opacity-40 border ${
            confirm
              ? 'bg-[rgba(201,74,74,0.15)] border-[rgba(201,74,74,0.30)] text-[#C94A4A] hover:bg-[rgba(201,74,74,0.25)]'
              : 'bg-[var(--glass-bg-low)] border-[var(--glass-border)] text-[var(--color-text-muted)] hover:text-[#C94A4A] hover:border-[rgba(201,74,74,0.30)]'
          }`}
        >
          {confirm ? 'Confirmar exclusão' : 'Excluir'}
        </button>
        {confirm && (
          <button
            onClick={() => setConfirm(false)}
            className="px-3 py-1.5 text-xs bg-[var(--glass-bg-low)] border border-[var(--glass-border)] rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
          >
            Cancelar
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-[#C94A4A] max-w-xs text-right">{error}</p>
      )}
    </div>
  )
}
