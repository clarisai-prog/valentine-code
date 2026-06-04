'use client'

import { useState } from 'react'

export interface UniversoRow {
  id: string
  nome: string
  tema: 'noite' | 'espaco' | 'creme' | 'rose'
  corCriador: string
  corDestinatario: string
  magDigital: number
  magImpressao: number
}

const TEMAS = [
  { v: 'noite', label: 'Noite' },
  { v: 'espaco', label: 'Espaço' },
  { v: 'creme', label: 'Papel' },
  { v: 'rose', label: 'Rosé' },
] as const

export default function AdminMapaUniversosForm({ universos }: { universos: UniversoRow[] }) {
  const [rows, setRows] = useState<UniversoRow[]>(universos)
  const [saving, setSaving] = useState<string | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  function update(id: string, patch: Partial<UniversoRow>) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  async function save(r: UniversoRow) {
    setSaving(r.id)
    setOk(null)
    setErr(null)
    try {
      const res = await fetch('/api/admin/universo-mapa-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          universo: r.id,
          tema: r.tema,
          cor_criador: r.corCriador,
          cor_destinatario: r.corDestinatario,
          mag_digital: Number(r.magDigital),
          mag_impressao: Number(r.magImpressao),
        }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error ?? 'Falha ao salvar')
      }
      setOk(r.id)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Erro ao salvar')
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.id} className="glass rounded-xl p-4 flex flex-wrap items-end gap-4">
          <div className="min-w-[140px]">
            <p className="text-[var(--color-text)] font-medium text-sm">{r.nome}</p>
            <p className="text-[var(--color-text-muted)] text-[11px]">{r.id}</p>
          </div>

          <label className="text-xs text-[var(--color-text-muted)]">
            Tema
            <select
              value={r.tema}
              onChange={(e) => update(r.id, { tema: e.target.value as UniversoRow['tema'] })}
              className="block mt-1 bg-transparent border border-[var(--color-border,#3334)] rounded px-2 py-1 text-[var(--color-text)] text-sm"
            >
              {TEMAS.map((t) => (
                <option key={t.v} value={t.v} className="text-black">{t.label}</option>
              ))}
            </select>
          </label>

          <label className="text-xs text-[var(--color-text-muted)]">
            Criador
            <input
              type="color"
              value={r.corCriador}
              onChange={(e) => update(r.id, { corCriador: e.target.value })}
              className="block mt-1 h-8 w-12 bg-transparent border border-[var(--color-border,#3334)] rounded cursor-pointer"
            />
          </label>

          <label className="text-xs text-[var(--color-text-muted)]">
            Destinatário
            <input
              type="color"
              value={r.corDestinatario}
              onChange={(e) => update(r.id, { corDestinatario: e.target.value })}
              className="block mt-1 h-8 w-12 bg-transparent border border-[var(--color-border,#3334)] rounded cursor-pointer"
            />
          </label>

          <label className="text-xs text-[var(--color-text-muted)]">
            Densidade digital (mag)
            <input
              type="number"
              step="0.5"
              min="1"
              max="8.5"
              value={r.magDigital}
              onChange={(e) => update(r.id, { magDigital: Number(e.target.value) })}
              className="block mt-1 w-20 bg-transparent border border-[var(--color-border,#3334)] rounded px-2 py-1 text-[var(--color-text)] text-sm"
            />
          </label>

          <label className="text-xs text-[var(--color-text-muted)]">
            Densidade impressão (mag)
            <input
              type="number"
              step="0.5"
              min="1"
              max="8.5"
              value={r.magImpressao}
              onChange={(e) => update(r.id, { magImpressao: Number(e.target.value) })}
              className="block mt-1 w-20 bg-transparent border border-[var(--color-border,#3334)] rounded px-2 py-1 text-[var(--color-text)] text-sm"
            />
          </label>

          <button
            onClick={() => save(r)}
            disabled={saving === r.id}
            className="ml-auto text-xs px-4 py-2 rounded-full font-semibold bg-[var(--color-accent,#C97A8E)] text-white disabled:opacity-50"
          >
            {saving === r.id ? 'Salvando…' : ok === r.id ? 'Salvo ✓' : 'Salvar'}
          </button>
        </div>
      ))}
      {err && <p className="text-sm" style={{ color: '#C94A4A' }}>{err}</p>}
    </div>
  )
}
