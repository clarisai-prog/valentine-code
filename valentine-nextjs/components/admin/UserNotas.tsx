'use client'

import { useState } from 'react'
import { AdminButton } from './ui/AdminButton'
import { Save, StickyNote } from 'lucide-react'

interface Props {
  userId: string
  initialNotas: string
}

export default function UserNotas({ userId, initialNotas }: Props) {
  const [notas, setNotas] = useState(initialNotas)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const salvar = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      const res = await fetch(`/api/admin/users/${userId}/notas`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notas }),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error ?? 'Erro ao salvar')
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Erro ao salvar notas')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <StickyNote size={14} className="text-[var(--ori-rose-primary)]" />
        <p className="text-[var(--color-text-muted)] text-[10px] uppercase tracking-wider">Notas internas</p>
      </div>
      <textarea
        value={notas}
        onChange={(e) => setNotas(e.target.value)}
        placeholder="Anotações sobre este usuário (visíveis apenas para admin)..."
        rows={4}
        className="w-full bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--ori-rose-primary)] transition-all resize-none"
      />
      {saveError && (
        <div role="alert" className="mt-2 rounded-lg px-3 py-1.5 text-xs bg-[rgba(201,74,74,0.10)] border border-[rgba(201,74,74,0.20)] text-[#C94A4A]">
          {saveError}
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] text-[var(--color-text-muted)]">{saved ? 'Salvo!' : 'Alterações não salvas'}</span>
        <AdminButton onClick={salvar} variant="secondary" size="sm" disabled={saving}>
          <Save size={12} className="mr-1" />
          {saving ? 'Salvando...' : 'Salvar'}
        </AdminButton>
      </div>
    </div>
  )
}
