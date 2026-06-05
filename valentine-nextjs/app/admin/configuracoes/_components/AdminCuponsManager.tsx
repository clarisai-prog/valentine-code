'use client'

import { useState, useEffect, useCallback } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'
import { usePlanos } from '@/hooks/usePlanos'

interface Cupom {
  id: string
  codigo: string
  descricao: string | null
  tipo: 'percentual' | 'fixo'
  valor: number
  minimo_compra: number
  limite_global: number
  limite_por_usuario: number
  valido_de: string
  valido_ate: string | null
  planos_validos: string[]
  ativo: boolean
  usos: number
}

const inputCls = 'w-full rounded-lg px-2.5 py-1.5 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)] outline-none'

type FormState = {
  codigo: string; descricao: string; tipo: 'percentual' | 'fixo'; valor: number
  minimo_compra: number; limite_global: number; limite_por_usuario: number
  valido_ate: string; planos_validos: string[]; ativo: boolean
}
const blank: FormState = {
  codigo: '', descricao: '', tipo: 'percentual', valor: 10,
  minimo_compra: 0, limite_global: -1, limite_por_usuario: 1,
  valido_ate: '', planos_validos: ['1', '2', '3'], ativo: true,
}

export default function AdminCuponsManager() {
  const { data: planosData } = usePlanos()
  const planos = planosData?.planos ?? [{ tipo: 1, nome: 'Essencial' }, { tipo: 2, nome: 'Universo' }, { tipo: 3, nome: 'Amor Eterno' }] as { tipo: number; nome: string }[]

  const [cupons, setCupons] = useState<Cupom[] | null>(null)
  const [form, setForm] = useState<FormState>(blank)
  const [editId, setEditId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const r = await apiFetch<{ cupons: Cupom[] }>('/api/admin/cupons')
      setCupons(r.cupons ?? [])
    } catch (e) { setErr((e as Error).message) }
  }, [])
  useEffect(() => { void load() }, [load])

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }))
  const togglePlano = (t: string) =>
    setForm((f) => ({ ...f, planos_validos: f.planos_validos.includes(t) ? f.planos_validos.filter((x) => x !== t) : [...f.planos_validos, t] }))

  function editar(c: Cupom) {
    setEditId(c.id)
    setForm({
      codigo: c.codigo, descricao: c.descricao ?? '', tipo: c.tipo, valor: c.valor,
      minimo_compra: c.minimo_compra, limite_global: c.limite_global, limite_por_usuario: c.limite_por_usuario,
      valido_ate: c.valido_ate ? c.valido_ate.slice(0, 10) : '', planos_validos: c.planos_validos, ativo: c.ativo,
    })
  }
  function cancelar() { setEditId(null); setForm(blank); setErr(null) }

  async function salvar() {
    setSaving(true); setErr(null)
    const payload = {
      ...(editId ? {} : { codigo: form.codigo }),
      descricao: form.descricao || null,
      tipo: form.tipo,
      valor: form.valor,
      minimo_compra: form.minimo_compra,
      limite_global: form.limite_global,
      limite_por_usuario: form.limite_por_usuario,
      valido_ate: form.valido_ate || null,
      planos_validos: form.planos_validos,
      ativo: form.ativo,
    }
    try {
      if (editId) await apiFetch(`/api/admin/cupons/${editId}`, { method: 'PATCH', body: payload })
      else await apiFetch('/api/admin/cupons', { method: 'POST', body: payload })
      cancelar(); await load()
    } catch (e) {
      setErr(e instanceof ApiClientError ? e.message : 'Erro ao salvar.')
    } finally { setSaving(false) }
  }

  async function toggleAtivo(c: Cupom) {
    try { await apiFetch(`/api/admin/cupons/${c.id}`, { method: 'PATCH', body: { ativo: !c.ativo } }); await load() }
    catch (e) { setErr((e as Error).message) }
  }
  async function apagar(c: Cupom) {
    if (!confirm(`Apagar/desativar o cupom ${c.codigo}?`)) return
    try { await apiFetch(`/api/admin/cupons/${c.id}`, { method: 'DELETE' }); await load() }
    catch (e) { setErr((e as Error).message) }
  }

  return (
    <div className="space-y-5">
      {/* Form criar/editar */}
      <div className="rounded-xl p-4 border border-[var(--color-border)]">
        <p className="text-sm font-semibold text-[var(--color-text)] mb-3">{editId ? 'Editar cupom' : 'Novo cupom'}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <label className="text-xs text-[var(--color-text-muted)]">Código
            <input className={inputCls} value={form.codigo} disabled={!!editId} onChange={(e) => set({ codigo: e.target.value.toUpperCase() })} placeholder="AMOR10" />
          </label>
          <label className="text-xs text-[var(--color-text-muted)]">Tipo
            <select className={inputCls} value={form.tipo} onChange={(e) => set({ tipo: e.target.value as FormState['tipo'] })}>
              <option value="percentual">Percentual (%)</option>
              <option value="fixo">Fixo (R$)</option>
            </select>
          </label>
          <label className="text-xs text-[var(--color-text-muted)]">Valor {form.tipo === 'percentual' ? '(%)' : '(R$)'}
            <input type="number" step="0.01" min={0} className={inputCls} value={form.valor} onChange={(e) => set({ valor: Number(e.target.value) })} />
          </label>
          <label className="text-xs text-[var(--color-text-muted)]">Mínimo compra (R$)
            <input type="number" step="0.01" min={0} className={inputCls} value={form.minimo_compra} onChange={(e) => set({ minimo_compra: Number(e.target.value) })} />
          </label>
          <label className="text-xs text-[var(--color-text-muted)]">Limite global (-1 = ∞)
            <input type="number" className={inputCls} value={form.limite_global} onChange={(e) => set({ limite_global: Number(e.target.value) })} />
          </label>
          <label className="text-xs text-[var(--color-text-muted)]">Limite por usuário (-1 = ∞)
            <input type="number" className={inputCls} value={form.limite_por_usuario} onChange={(e) => set({ limite_por_usuario: Number(e.target.value) })} />
          </label>
          <label className="text-xs text-[var(--color-text-muted)]">Válido até
            <input type="date" className={inputCls} value={form.valido_ate} onChange={(e) => set({ valido_ate: e.target.value })} />
          </label>
          <label className="text-xs text-[var(--color-text-muted)]">Descrição
            <input className={inputCls} value={form.descricao} maxLength={200} onChange={(e) => set({ descricao: e.target.value })} />
          </label>
        </div>
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          <span className="text-xs text-[var(--color-text-muted)]">Planos válidos:</span>
          {planos.map((p) => (
            <label key={p.tipo} className="text-xs text-[var(--color-text)] flex items-center gap-1">
              <input type="checkbox" checked={form.planos_validos.includes(String(p.tipo))} onChange={() => togglePlano(String(p.tipo))} />
              {p.nome}
            </label>
          ))}
          <label className="text-xs text-[var(--color-text)] flex items-center gap-1 ml-auto">
            <input type="checkbox" checked={form.ativo} onChange={(e) => set({ ativo: e.target.checked })} /> Ativo
          </label>
        </div>
        <div className="flex items-center gap-3 mt-4">
          <button onClick={salvar} disabled={saving} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[var(--color-accent,#C97A8E)] disabled:opacity-50">
            {saving ? 'Salvando…' : editId ? 'Salvar alterações' : 'Criar cupom'}
          </button>
          {editId && <button onClick={cancelar} className="text-xs text-[var(--color-text-muted)]">cancelar</button>}
          {err && <span className="text-xs text-[#C94A4A]">{err}</span>}
        </div>
      </div>

      {/* Lista */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--color-text-muted)] text-xs uppercase tracking-wider">
              <th className="py-2 pr-3">Código</th><th className="py-2 px-2">Desconto</th>
              <th className="py-2 px-2">Mín.</th><th className="py-2 px-2">Usos</th>
              <th className="py-2 px-2">Validade</th><th className="py-2 px-2">Planos</th>
              <th className="py-2 px-2">Status</th><th className="py-2 px-2">Ações</th>
            </tr>
          </thead>
          <tbody>
            {cupons === null ? (
              <tr><td colSpan={8} className="py-3 text-[var(--color-text-muted)] text-xs">Carregando…</td></tr>
            ) : cupons.length === 0 ? (
              <tr><td colSpan={8} className="py-3 text-[var(--color-text-muted)] text-xs">Nenhum cupom ainda.</td></tr>
            ) : cupons.map((c) => (
              <tr key={c.id} className="border-t border-[var(--color-border)] text-[var(--color-text)]">
                <td className="py-2 pr-3 font-mono">{c.codigo}</td>
                <td className="py-2 px-2">{c.tipo === 'percentual' ? `${c.valor}%` : `R$ ${c.valor}`}</td>
                <td className="py-2 px-2">{c.minimo_compra ? `R$ ${c.minimo_compra}` : '—'}</td>
                <td className="py-2 px-2">{c.usos}{c.limite_global >= 0 ? `/${c.limite_global}` : ''}</td>
                <td className="py-2 px-2 text-xs">{c.valido_ate ? new Date(c.valido_ate).toLocaleDateString('pt-BR') : '∞'}</td>
                <td className="py-2 px-2 text-xs">{c.planos_validos.join(', ')}</td>
                <td className="py-2 px-2">
                  <button onClick={() => toggleAtivo(c)} className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: c.ativo ? '#2A8B7A22' : '#C94A4A22', color: c.ativo ? '#2A8B7A' : '#C94A4A' }}>
                    {c.ativo ? 'Ativo' : 'Inativo'}
                  </button>
                </td>
                <td className="py-2 px-2 text-xs whitespace-nowrap">
                  <button onClick={() => editar(c)} className="text-[var(--color-text-muted)] hover:underline mr-3">editar</button>
                  <button onClick={() => apagar(c)} className="text-[#C94A4A] hover:underline">apagar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
