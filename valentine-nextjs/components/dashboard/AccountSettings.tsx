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

  const [showChangePass, setShowChangePass] = useState(false)
  const [currentPass, setCurrentPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmNewPass, setConfirmNewPass] = useState('')
  const [changePassError, setChangePassError] = useState<string | null>(null)
  const [changePassOk, setChangePassOk] = useState(false)
  const [changingPass, setChangingPass] = useState(false)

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

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setChangePassError(null)
    if (newPass !== confirmNewPass) {
      setChangePassError('As senhas não coincidem')
      return
    }
    setChangingPass(true)
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: { currentPassword: currentPass, newPassword: newPass },
      })
      setChangePassOk(true)
      setCurrentPass(''); setNewPass(''); setConfirmNewPass('')
      setTimeout(() => { setShowChangePass(false); setChangePassOk(false) }, 2000)
    } catch (err) {
      const msg = (err as ApiClientError).message ?? 'Erro ao alterar senha'
      setChangePassError(msg === 'Senha atual incorreta' ? 'Senha atual incorreta' : msg)
    } finally {
      setChangingPass(false)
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

        {/* Alterar senha */}
        {!showChangePass ? (
          <button
            onClick={() => setShowChangePass(true)}
            className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition"
          >
            <span className="text-xl">🔑</span>
            <div>
              <p className="text-white text-sm font-medium">Alterar senha</p>
              <p className="text-white/40 text-xs">Troque sua senha de acesso</p>
            </div>
          </button>
        ) : (
          <form
            onSubmit={handleChangePassword}
            className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-3"
          >
            <p className="text-white text-sm font-medium">🔑 Alterar senha</p>
            {changePassOk && (
              <p className="text-emerald-400 text-sm">✓ Senha alterada com sucesso!</p>
            )}
            <input
              type="password"
              required
              placeholder="Senha atual"
              value={currentPass}
              onChange={(e) => { setCurrentPass(e.target.value); setChangePassError(null) }}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-pink-400 transition"
              disabled={changingPass}
              autoComplete="current-password"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Nova senha (mín. 8 caracteres, letras e números)"
              value={newPass}
              onChange={(e) => { setNewPass(e.target.value); setChangePassError(null) }}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-pink-400 transition"
              disabled={changingPass}
              autoComplete="new-password"
            />
            <input
              type="password"
              required
              placeholder="Confirmar nova senha"
              value={confirmNewPass}
              onChange={(e) => { setConfirmNewPass(e.target.value); setChangePassError(null) }}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-pink-400 transition"
              disabled={changingPass}
              autoComplete="new-password"
            />
            {changePassError && (
              <p className="text-red-400 text-xs">{changePassError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={changingPass || !currentPass || !newPass || !confirmNewPass}
                className="flex-1 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white py-2 rounded-xl text-sm font-semibold transition"
              >
                {changingPass ? 'Salvando...' : 'Salvar nova senha'}
              </button>
              <button
                type="button"
                onClick={() => { setShowChangePass(false); setCurrentPass(''); setNewPass(''); setConfirmNewPass(''); setChangePassError(null) }}
                className="px-4 py-2 rounded-xl bg-white/10 text-white/60 text-sm transition hover:bg-white/15"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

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
