'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

const inputStyle = {
  backgroundColor: 'var(--wiz-input-bg)',
  borderColor: 'var(--wiz-border)',
  color: 'var(--wiz-text)',
}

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
    <section
      className="rounded-2xl p-6 mt-8"
      style={{
        backgroundColor: 'var(--wiz-card)',
        border: '1px solid var(--wiz-border)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.04)',
      }}
    >
      <h2 className="font-semibold text-base mb-1" style={{ color: 'var(--wiz-text)' }}>
        Minha Conta
      </h2>
      <p className="text-sm mb-5" style={{ color: 'var(--wiz-muted)' }}>{email}</p>

      <div className="flex flex-col gap-3">
        {/* Exportar dados */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl border transition-all duration-150 hover:opacity-80 disabled:opacity-50"
          style={{ backgroundColor: 'var(--wiz-input-bg)', borderColor: 'var(--wiz-border)' }}
        >
          <span className="text-xl">📦</span>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
              {exporting ? 'Gerando arquivo...' : 'Exportar meus dados'}
            </p>
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
              Baixar JSON com todos seus dados (LGPD Art. 20)
            </p>
          </div>
        </button>

        {/* Alterar senha */}
        {!showChangePass ? (
          <button
            onClick={() => setShowChangePass(true)}
            className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl border transition-all duration-150 hover:opacity-80"
            style={{ backgroundColor: 'var(--wiz-input-bg)', borderColor: 'var(--wiz-border)' }}
          >
            <span className="text-xl">🔑</span>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>Alterar senha</p>
              <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Troque sua senha de acesso</p>
            </div>
          </button>
        ) : (
          <form
            onSubmit={handleChangePassword}
            className="rounded-xl p-4 flex flex-col gap-3"
            style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
          >
            <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>🔑 Alterar senha</p>
            {changePassOk && (
              <p className="text-sm" style={{ color: 'var(--wiz-rose)' }}>✓ Senha alterada com sucesso!</p>
            )}
            {(['Senha atual', 'Nova senha (mín. 8 caracteres, letras e números)', 'Confirmar nova senha'] as const).map((ph, idx) => (
              <input
                key={idx}
                type="password"
                required
                minLength={idx === 1 ? 8 : undefined}
                placeholder={ph}
                value={[currentPass, newPass, confirmNewPass][idx]}
                onChange={(e) => {
                  const v = e.target.value
                  if (idx === 0) { setCurrentPass(v); setChangePassError(null) }
                  else if (idx === 1) { setNewPass(v); setChangePassError(null) }
                  else { setConfirmNewPass(v); setChangePassError(null) }
                }}
                className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all duration-200"
                style={inputStyle}
                disabled={changingPass}
                autoComplete={idx === 0 ? 'current-password' : 'new-password'}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              />
            ))}
            {changePassError && (
              <p className="text-xs text-red-500">{changePassError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={changingPass || !currentPass || !newPass || !confirmNewPass}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition disabled:opacity-50"
                style={{ backgroundColor: 'var(--wiz-rose)' }}
              >
                {changingPass ? 'Salvando...' : 'Salvar nova senha'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowChangePass(false)
                  setCurrentPass(''); setNewPass(''); setConfirmNewPass('')
                  setChangePassError(null)
                }}
                className="px-4 py-2 rounded-xl text-sm transition hover:opacity-80"
                style={{ backgroundColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* Links legais */}
        <div className="flex gap-3 px-1">
          <Link href="/privacy" className="text-xs transition hover:opacity-80" style={{ color: 'var(--wiz-muted)' }}>
            Política de Privacidade
          </Link>
          <Link href="/terms" className="text-xs transition hover:opacity-80" style={{ color: 'var(--wiz-muted)' }}>
            Termos de Serviço
          </Link>
        </div>

        {/* Deletar conta */}
        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            className="text-left px-4 py-3 rounded-xl transition hover:opacity-90"
            style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">🗑️</span>
              <div>
                <p className="text-sm font-medium text-red-600">Deletar minha conta</p>
                <p className="text-xs text-red-400">Remove todos os dados permanentemente (LGPD Art. 17)</p>
              </div>
            </div>
          </button>
        ) : (
          <form
            onSubmit={handleDelete}
            className="rounded-xl p-4 flex flex-col gap-3"
            style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}
          >
            <p className="text-sm font-medium text-red-600">⚠️ Esta ação é irreversível</p>
            <p className="text-xs text-red-500">
              Todos os seus projetos, fotos e dados serão permanentemente deletados.
              Digite sua senha para confirmar.
            </p>
            <input
              type="password"
              required
              placeholder="Sua senha atual"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all duration-200"
              style={{ backgroundColor: '#FFF', borderColor: '#FECACA', color: 'var(--wiz-text)' }}
              disabled={deleting}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#F87171' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = '#FECACA' }}
            />
            {deleteError && (
              <p className="text-xs text-red-600">{deleteError}</p>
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
                className="px-4 py-2 rounded-xl text-sm transition hover:opacity-80"
                style={{ backgroundColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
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
