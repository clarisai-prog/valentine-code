'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, UserCircle, KeyRound, Package, Trash2, ShieldAlert, Check } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

const inputStyle = {
  backgroundColor: 'var(--wiz-input-bg)',
  borderColor: 'var(--wiz-border)',
  color: 'var(--wiz-text)',
}

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

function maskTelefone(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 11)
  if (!d) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export default function AccountSettings() {
  const router = useRouter()
  const { email, logout } = useAuth()
  const { fullName, nascDiaMes, telefone: telPerfil, loading: loadingPerfil, refetch: refetchPerfil } = useProfile()

  const [showPerfil, setShowPerfil] = useState(false)
  const [nomePerfil, setNomePerfil] = useState('')
  const [nascMes, setNascMes] = useState('')
  const [nascDia, setNascDia] = useState('')
  const [telefonePerfil, setTelefonePerfil] = useState('')
  const [savingPerfil, setSavingPerfil] = useState(false)
  const [perfilError, setPerfilError] = useState<string | null>(null)
  const [perfilOk, setPerfilOk] = useState(false)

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

  function openPerfil() {
    setNomePerfil(fullName ?? '')
    if (nascDiaMes) {
      const [mm = '', dd = ''] = nascDiaMes.split('-')
      setNascMes(mm)
      setNascDia(dd)
    } else {
      setNascMes('')
      setNascDia('')
    }
    setTelefonePerfil(telPerfil ? maskTelefone(telPerfil) : '')
    setPerfilError(null)
    setShowPerfil(true)
  }

  async function handleSavePerfil(e: React.FormEvent) {
    e.preventDefault()
    setPerfilError(null)
    setSavingPerfil(true)
    try {
      const body: Record<string, unknown> = { full_name: nomePerfil.trim() || undefined }
      const tel = telefonePerfil.replace(/\D/g, '')
      body.telefone = tel || null
      body.nasc_dia_mes = nascMes && nascDia ? `${nascMes}-${nascDia}` : null
      await apiFetch('/api/auth/profile', { method: 'PATCH', body })
      setPerfilOk(true)
      refetchPerfil()
      setTimeout(() => { setPerfilOk(false); setShowPerfil(false) }, 2000)
    } catch (err) {
      setPerfilError((err as ApiClientError).message ?? 'Erro ao salvar perfil')
    } finally {
      setSavingPerfil(false)
    }
  }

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
    <div className="flex flex-col gap-4">
      {/* Email info */}
      <div
        className="rounded-xl px-4 py-3 flex items-center gap-3"
        style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
      >
        <Mail size={20} strokeWidth={1.5} style={{ color: 'var(--wiz-muted)' }} className="flex-shrink-0" />
        <div>
          <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>E-mail de acesso</p>
          <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>{email}</p>
        </div>
      </div>

      {/* Seção: Perfil */}
      <SectionTitle label="Perfil" />
      <div className="flex flex-col gap-2">
        {/* Meu Perfil */}
        {!showPerfil ? (
          <button
            onClick={openPerfil}
            className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl border transition-all duration-150 hover:opacity-80"
            style={{ backgroundColor: 'var(--wiz-input-bg)', borderColor: 'var(--wiz-border)' }}
          >
            <UserCircle size={20} strokeWidth={1.5} style={{ color: 'var(--wiz-muted)' }} className="flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>Meu Perfil</p>
              <p className="text-xs truncate" style={{ color: 'var(--wiz-muted)' }}>
                {loadingPerfil ? 'Carregando...' : (fullName || 'Nome não configurado')}
              </p>
            </div>
          </button>
        ) : (
          <form
            onSubmit={handleSavePerfil}
            className="rounded-xl p-4 flex flex-col gap-3"
            style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
          >
            <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>Meu Perfil</p>
            {perfilOk && (
              <p className="text-sm inline-flex items-center gap-1" style={{ color: 'var(--wiz-rose)' }}>
                <Check size={14} strokeWidth={2.5} /> Perfil atualizado!
              </p>
            )}
            <input
              type="text"
              required
              placeholder="Seu nome completo"
              value={nomePerfil}
              onChange={(e) => { setNomePerfil(e.target.value); setPerfilError(null) }}
              className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all duration-200"
              style={inputStyle}
              maxLength={100}
              disabled={savingPerfil}
              autoComplete="name"
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
            <div className="flex gap-2">
              <select
                value={nascMes}
                onChange={(e) => setNascMes(e.target.value)}
                disabled={savingPerfil}
                className="flex-1 rounded-xl px-3 py-2.5 text-sm border outline-none"
                style={inputStyle}
                aria-label="Mês de aniversário"
              >
                <option value="">Mês nasc.</option>
                {MESES.map((m, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{m}</option>
                ))}
              </select>
              <select
                value={nascDia}
                onChange={(e) => setNascDia(e.target.value)}
                disabled={savingPerfil}
                className="w-24 rounded-xl px-3 py-2.5 text-sm border outline-none"
                style={inputStyle}
                aria-label="Dia de aniversário"
              >
                <option value="">Dia</option>
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
                ))}
              </select>
            </div>
            <input
              type="tel"
              placeholder="(11) 91234-5678"
              value={telefonePerfil}
              onChange={(e) => { setTelefonePerfil(maskTelefone(e.target.value)); setPerfilError(null) }}
              className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all duration-200"
              style={inputStyle}
              disabled={savingPerfil}
              inputMode="numeric"
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
            {perfilError && (
              <p className="text-xs text-red-500">{perfilError}</p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingPerfil || !nomePerfil.trim()}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition disabled:opacity-50"
                style={{ backgroundColor: 'var(--wiz-rose)' }}
              >
                {savingPerfil ? 'Salvando...' : 'Salvar perfil'}
              </button>
              <button
                type="button"
                onClick={() => { setShowPerfil(false); setPerfilError(null) }}
                className="px-4 py-2 rounded-xl text-sm transition hover:opacity-80"
                style={{ backgroundColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* Seção: Segurança */}
        </div>
        <SectionTitle label="Segurança" />
        <div className="flex flex-col gap-2">

        {/* Alterar senha */}
        {!showChangePass ? (
          <button
            onClick={() => setShowChangePass(true)}
            className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl border transition-all duration-150 hover:opacity-80"
            style={{ backgroundColor: 'var(--wiz-input-bg)', borderColor: 'var(--wiz-border)' }}
          >
            <KeyRound size={20} strokeWidth={1.5} style={{ color: 'var(--wiz-muted)' }} className="flex-shrink-0" />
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
            <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>Alterar senha</p>
            {changePassOk && (
              <p className="text-sm inline-flex items-center gap-1" style={{ color: 'var(--wiz-rose)' }}>
                <Check size={14} strokeWidth={2.5} /> Senha alterada com sucesso!
              </p>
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

        {/* Seção: Privacidade LGPD */}
        </div>
        <SectionTitle label="Privacidade (LGPD)" />
        <div className="flex flex-col gap-2">

        {/* Exportar dados */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl border transition-all duration-150 hover:opacity-80 disabled:opacity-50"
          style={{ backgroundColor: 'var(--wiz-input-bg)', borderColor: 'var(--wiz-border)' }}
        >
          <Package size={20} strokeWidth={1.5} style={{ color: 'var(--wiz-muted)' }} className="flex-shrink-0" />
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
              {exporting ? 'Gerando arquivo...' : 'Exportar meus dados'}
            </p>
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
              Baixar JSON com todos seus dados (LGPD Art. 20)
            </p>
          </div>
        </button>

        {/* Deletar conta */}
        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            className="text-left px-4 py-3 rounded-xl transition hover:opacity-90"
            style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}
          >
            <div className="flex items-center gap-3">
              <Trash2 size={20} strokeWidth={1.5} className="text-red-400 flex-shrink-0" />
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
            <p className="text-sm font-medium text-red-600 inline-flex items-center gap-1.5">
              <ShieldAlert size={16} /> Esta ação é irreversível
            </p>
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

        {/* Rodapé legal */}
        <div
          className="rounded-xl px-4 py-3 flex items-center gap-4"
          style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
        >
          <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Termos legais:</span>
          <Link href="/privacy" className="text-xs transition hover:opacity-80" style={{ color: 'var(--wiz-rose-dark)' }}>
            Política de Privacidade
          </Link>
          <span style={{ color: 'var(--wiz-border)' }}>|</span>
          <Link href="/terms" className="text-xs transition hover:opacity-80" style={{ color: 'var(--wiz-rose-dark)' }}>
            Termos de Serviço
          </Link>
        </div>
    </div>
  )
}

function SectionTitle({ label }: { label: string }) {
  return (
    <p
      className="text-xs font-semibold uppercase tracking-widest px-1 pt-2"
      style={{ color: 'var(--wiz-muted)' }}
    >
      {label}
    </p>
  )
}
