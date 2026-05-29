'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { AdminButton } from './ui/AdminButton'
import AdminConfirmModal from './AdminConfirmModal'
import { Lock, Unlock, Trash2, Eye } from 'lucide-react'

interface Props {
  userId: string
  email: string
  isBanned: boolean
}

type ConfirmType = 'block' | 'unblock' | 'delete'

export default function UserDetalheActions({ userId, email, isBanned }: Props) {
  const router = useRouter()
  const [confirm, setConfirm] = useState<ConfirmType | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async () => {
    if (!confirm) return
    setLoading(true)
    setError(null)

    try {
      const url = confirm === 'delete'
        ? `/api/admin/users/${userId}`
        : `/api/admin/users/${userId}/${confirm}`
      const method = confirm === 'delete' ? 'DELETE' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro')

      if (confirm === 'delete') {
        router.push('/admin/usuarios')
      } else {
        router.refresh()
        setConfirm(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }, [confirm, userId, router])

  const configs: Record<ConfirmType, { title: string; description: string; confirmLabel: string; variant: 'warning' | 'info' | 'danger' }> = {
    block: {
      title: 'Bloquear usuário',
      description: `O usuário ${email} será bloqueado e não poderá acessar a plataforma.`,
      confirmLabel: 'Bloquear',
      variant: 'warning',
    },
    unblock: {
      title: 'Desbloquear usuário',
      description: `O usuário ${email} será desbloqueado e poderá acessar novamente.`,
      confirmLabel: 'Desbloquear',
      variant: 'info',
    },
    delete: {
      title: 'Deletar usuário',
      description: `ATENÇÃO: O usuário ${email} será permanentemente removido, junto com seus presentes e pagamentos.`,
      confirmLabel: 'Deletar permanentemente',
      variant: 'danger',
    },
  }

  const config = confirm ? configs[confirm] : null

  return (
    <>
      <div className="flex gap-2">
        <AdminButton
          href={`/admin/usuarios/${userId}`}
          variant="ghost"
          size="sm"
        >
          <Eye size={12} className="mr-1" /> Ver perfil
        </AdminButton>
        <AdminButton
          onClick={() => setConfirm(isBanned ? 'unblock' : 'block')}
          variant="secondary"
          size="sm"
        >
          {isBanned ? <Unlock size={12} className="mr-1" /> : <Lock size={12} className="mr-1" />}
          {isBanned ? 'Desbloquear' : 'Bloquear'}
        </AdminButton>
        <AdminButton
          onClick={() => setConfirm('delete')}
          variant="ghost"
          size="sm"
          className="text-[#C94A4A] hover:bg-[rgba(201,74,74,0.08)]"
        >
          <Trash2 size={12} className="mr-1" /> Deletar
        </AdminButton>
      </div>

      {config && (
        <AdminConfirmModal
          open={!!confirm}
          title={config.title}
          description={config.description}
          confirmLabel={config.confirmLabel}
          variant={config.variant}
          onConfirm={execute}
          onCancel={() => { setConfirm(null); setError(null) }}
          loading={loading}
          error={error}
        />
      )}
    </>
  )
}
