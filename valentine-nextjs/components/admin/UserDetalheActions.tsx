'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { AdminButton } from './ui/AdminButton'
import AdminConfirmModal from './AdminConfirmModal'
import UserEditModal from './UserEditModal'
import UserEmailModal from './UserEmailModal'
import { Lock, Unlock, Trash2, Eye, Pencil, Send, KeyRound, UserCog } from 'lucide-react'

interface Props {
  userId: string
  email: string
  isBanned: boolean
  fullName: string | null
  telefone: string | null
  role: 'user' | 'admin'
}

type ConfirmType = 'block' | 'unblock' | 'delete' | 'reset' | 'impersonate'

export default function UserDetalheActions({ userId, email, isBanned, fullName, telefone, role }: Props) {
  const router = useRouter()
  const [confirm, setConfirm] = useState<ConfirmType | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [emailOpen, setEmailOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async () => {
    if (!confirm) return
    setLoading(true)
    setError(null)

    try {
      const routes: Record<ConfirmType, { url: string; method: string }> = {
        block: { url: `/api/admin/users/${userId}/block`, method: 'POST' },
        unblock: { url: `/api/admin/users/${userId}/unblock`, method: 'POST' },
        delete: { url: `/api/admin/users/${userId}`, method: 'DELETE' },
        reset: { url: `/api/admin/users/${userId}/reset-password`, method: 'POST' },
        impersonate: { url: `/api/admin/users/${userId}/impersonate`, method: 'POST' },
      }
      const { url, method } = routes[confirm]
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro')

      // Impersonate (Opção A): redireciona com o token. Troca de sessão real é follow-up.
      if (confirm === 'impersonate' && json.token) {
        window.location.href = `/dashboard?impersonate_token=${json.token}`
        return
      }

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
    reset: {
      title: 'Resetar senha',
      description: `Será enviado um e-mail de redefinição de senha para ${email}.`,
      confirmLabel: 'Enviar e-mail',
      variant: 'info',
    },
    impersonate: {
      title: 'Impersonar usuário',
      description: `Você gerará um acesso temporário como ${email}. A ação fica registrada no audit trail.`,
      confirmLabel: 'Entrar como usuário',
      variant: 'warning',
    },
  }

  const config = confirm ? configs[confirm] : null

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <AdminButton href={`/admin/usuarios/${userId}`} variant="ghost" size="sm">
          <Eye size={12} className="mr-1" /> Ver perfil
        </AdminButton>
        <AdminButton onClick={() => setEditOpen(true)} variant="secondary" size="sm">
          <Pencil size={12} className="mr-1" /> Editar
        </AdminButton>
        <AdminButton onClick={() => setEmailOpen(true)} variant="secondary" size="sm">
          <Send size={12} className="mr-1" /> Enviar e-mail
        </AdminButton>
        <AdminButton onClick={() => setConfirm('reset')} variant="secondary" size="sm">
          <KeyRound size={12} className="mr-1" /> Resetar senha
        </AdminButton>
        <AdminButton onClick={() => setConfirm('impersonate')} variant="secondary" size="sm">
          <UserCog size={12} className="mr-1" /> Impersonar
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

      <UserEditModal
        user={editOpen ? { id: userId, full_name: fullName, telefone, role } : null}
        onClose={() => setEditOpen(false)}
        onSaved={() => router.refresh()}
      />
      <UserEmailModal
        target={emailOpen ? { id: userId, email } : null}
        onClose={() => setEmailOpen(false)}
        onSent={() => {}}
      />
    </>
  )
}
