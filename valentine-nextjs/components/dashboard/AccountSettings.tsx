'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

export default function AccountSettings() {
  const router = useRouter()
  const { email, logout } = useAuth()

  const [showDelete, setShowDelete] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      const res = await fetch('/api/user/export', { credentials: 'same-origin' })
      if (!res.ok) throw new Error('Falha ao exportar')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `espacoamori-meus-dados-${Date.now()}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Não foi possível exportar os dados. Tente novamente.')
    } finally {
      setExporting(false)
    }
  }

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault()
    setDeleteError(null)
    setDeleting(true)
    try {
      await apiFetch('/api/auth/delete-account', {
        method: 'DELETE',
        body: { password: deletePassword },
      })
      await logout()
      router.replace('/?conta=deletada')
    } catch (err) {
      const msg = (err as ApiClientError).message ?? 'Erro ao deletar conta'
      setDeleteError(msg === 'Credenciais inválidas' ? 'Senha incorreta' : msg)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="glass rounded-2xl p-6 mt-8">
      <h2 className="text-white font-semibold text-base mb-1">Minha Conta</h2>
      <p className="text-white/40 text-sm mb-5">{email}</p>

      <div className="flex flex-col gap-3">
        {/* Exportar dados */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition disabled:opacity-50"
        >
          <span className="text-xl">📦</span>
          <div>
            <p className="text-white text-sm font-medium">
              {exporting ? 'Gerando arquivo...' : 'Exportar meus dados'}
            </p>
            <p className="text-white/40 text-xs">Baixar JSON com todos seus dados (LGPD Art. 20)</p>
          </div>
        </button>

        {/* Links legais */}
        <div className="flex gap-3 px-1">
          <Link href="/privacy" className="text-white/40 hover:text-pink-300 text-xs transition">
            Política de Privacidade
          </Link>
          <Link href="/terms" className="text-white/40 hover:text-pink-300 text-xs transition">
            Termos de Serviço
          </Link>
        </div>

        {/* Deletar conta */}
        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            className="text-left px-4 py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">🗑️</span>
              <div>
                <p className="text-red-400 text-sm font-medium">Deletar minha conta</p>
                <p className="text-white/30 text-xs">Remove todos os dados permanentemente (LGPD Art. 17)</p>
              </div>
            </div>
          </button>
        ) : (
          <form
            onSubmit={handleDelete}
            className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex flex-col gap-3"
          >
            <p className="text-red-300 text-sm font-medium">⚠️ Esta ação é irreversível</p>
            <p className="text-white/50 text-xs">
              Todos os seus projetos, fotos e dados serão permanentemente deletados.
              Digite sua senha para confirmar.
            </p>
            <input
              type="password"
              required
              placeholder="Sua senha atual"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-red-400 transition"
              disabled={deleting}
            />
            {deleteError && (
              <p className="text-red-400 text-xs">{deleteError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={deleting || !deletePassword}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-2 rounded-xl text-sm font-semibold transition"
              >
                {deleting ? 'Deletando...' : 'Confirmar exclusão'}
              </button>
              <button
                type="button"
                onClick={() => { setShowDelete(false); setDeletePassword(''); setDeleteError(null) }}
                className="px-4 py-2 rounded-xl bg-white/10 text-white/60 text-sm transition hover:bg-white/15"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
