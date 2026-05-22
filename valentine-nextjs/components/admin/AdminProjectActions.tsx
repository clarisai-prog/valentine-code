'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  projectId: string
  currentStatus: string
}

export default function AdminProjectActions({ projectId, currentStatus }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [confirm, setConfirm] = useState(false)

  const toggleStatus = async () => {
    setLoading(true)
    const newStatus = currentStatus === 'published' ? 'draft' : 'published'
    await fetch(`/api/admin/projetos/${projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    setLoading(false)
    router.refresh()
  }

  const deleteProject = async () => {
    if (!confirm) { setConfirm(true); return }
    setLoading(true)
    await fetch(`/api/admin/projetos/${projectId}`, { method: 'DELETE' })
    setLoading(false)
    router.push('/admin/projetos')
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={toggleStatus}
        disabled={loading}
        className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-40"
      >
        {currentStatus === 'published' ? 'Despublicar' : 'Publicar'}
      </button>
      <button
        onClick={deleteProject}
        disabled={loading}
        className={`px-3 py-1.5 text-xs rounded-lg transition-colors disabled:opacity-40 border
          ${confirm
            ? 'bg-red-500/20 border-red-500/40 text-red-300 hover:bg-red-500/30'
            : 'bg-white/5 border-white/10 text-white/40 hover:text-red-300 hover:border-red-500/30'
          }`}
      >
        {confirm ? 'Confirmar exclusão' : 'Excluir'}
      </button>
      {confirm && (
        <button
          onClick={() => setConfirm(false)}
          className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-white/30 hover:text-white transition-colors"
        >
          Cancelar
        </button>
      )}
    </div>
  )
}
