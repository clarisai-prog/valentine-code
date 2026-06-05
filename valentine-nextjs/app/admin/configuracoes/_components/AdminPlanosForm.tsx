'use client'

import { useState } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'

interface PlanoRow {
  tipo: number
  nome: string
  preco: number
  limite_fotos: number
  limite_playlist: number
  validade_meses: number
  ativo: boolean
  ordem: number
}
interface RecursoRow { key: string; nome: string; preco_upsell: number; descricao: string | null }
interface MatrizRow { plano_tipo: number; recurso: string; modo: 'off' | 'incluido' | 'upsell' }

const MODOS: MatrizRow['modo'][] = ['off', 'incluido', 'upsell']
const MODO_LABEL: Record<MatrizRow['modo'], string> = { off: 'Off', incluido: 'Incluído', upsell: 'Upsell' }

const inputCls = 'w-full rounded-lg px-2.5 py-1.5 text-sm bg-[var(--color-bg)] border border-[var(--color-border)] text-[var(--color-text)] outline-none'

export default function AdminPlanosForm({
  initialPlanos, initialRecursos, initialMatriz,
}: {
  initialPlanos: PlanoRow[]
  initialRecursos: RecursoRow[]
  initialMatriz: MatrizRow[]
}) {
  const [planos, setPlanos] = useState<PlanoRow[]>(initialPlanos)
  const [recursos, setRecursos] = useState<RecursoRow[]>(initialRecursos)
  const [modos, setModos] = useState<Record<string, MatrizRow['modo']>>(() => {
    const m: Record<string, MatrizRow['modo']> = {}
    for (const r of initialMatriz) m[`${r.plano_tipo}:${r.recurso}`] = r.modo
    return m
  })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const setPlano = (tipo: number, patch: Partial<PlanoRow>) =>
    setPlanos((ps) => ps.map((p) => (p.tipo === tipo ? { ...p, ...patch } : p)))
  const modoDe = (tipo: number, key: string): MatrizRow['modo'] => modos[`${tipo}:${key}`] ?? 'off'
  const setModo = (tipo: number, key: string, modo: MatrizRow['modo']) =>
    setModos((m) => ({ ...m, [`${tipo}:${key}`]: modo }))
  const setPreco = (key: string, preco_upsell: number) =>
    setRecursos((rs) => rs.map((r) => (r.key === key ? { ...r, preco_upsell } : r)))

  async function salvar() {
    setSaving(true); setMsg(null); setErr(null)
    try {
      const matriz: MatrizRow[] = []
      for (const p of planos) for (const r of recursos) matriz.push({ plano_tipo: p.tipo, recurso: r.key, modo: modoDe(p.tipo, r.key) })
      await apiFetch('/api/admin/planos', {
        method: 'PUT',
        body: {
          planos,
          matriz,
          recursos: recursos.map((r) => ({ key: r.key, preco_upsell: r.preco_upsell })),
        },
      })
      setMsg('Salvo! As mudanças valem para novos presentes/checkouts (já pagos não mudam).')
    } catch (e) {
      setErr(e instanceof ApiClientError ? e.message : 'Erro ao salvar.')
    } finally { setSaving(false) }
  }

  const planosOrd = [...planos].sort((a, b) => a.ordem - b.ordem)

  return (
    <div className="space-y-6">
      {/* Planos */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[var(--color-text-muted)] text-xs uppercase tracking-wider">
              <th className="py-2 pr-3">Plano</th>
              <th className="py-2 px-2">Preço (R$)</th>
              <th className="py-2 px-2">Fotos</th>
              <th className="py-2 px-2">Músicas</th>
              <th className="py-2 px-2">Validade (meses)</th>
              <th className="py-2 px-2">Ativo</th>
            </tr>
          </thead>
          <tbody>
            {planosOrd.map((p) => (
              <tr key={p.tipo} className="border-t border-[var(--color-border)]">
                <td className="py-2 pr-3">
                  <input className={inputCls} value={p.nome} onChange={(e) => setPlano(p.tipo, { nome: e.target.value })} />
                  <span className="text-[10px] text-[var(--color-text-muted)]">tipo {p.tipo}</span>
                </td>
                <td className="py-2 px-2"><input type="number" step="0.01" min={0} className={inputCls} value={p.preco} onChange={(e) => setPlano(p.tipo, { preco: Number(e.target.value) })} /></td>
                <td className="py-2 px-2"><input type="number" min={0} className={inputCls} value={p.limite_fotos} onChange={(e) => setPlano(p.tipo, { limite_fotos: Number(e.target.value) })} /></td>
                <td className="py-2 px-2"><input type="number" min={0} className={inputCls} value={p.limite_playlist} onChange={(e) => setPlano(p.tipo, { limite_playlist: Number(e.target.value) })} /></td>
                <td className="py-2 px-2"><input type="number" min={1} className={inputCls} value={p.validade_meses} onChange={(e) => setPlano(p.tipo, { validade_meses: Number(e.target.value) })} /></td>
                <td className="py-2 px-2 text-center"><input type="checkbox" checked={p.ativo} onChange={(e) => setPlano(p.tipo, { ativo: e.target.checked })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Matriz de recursos */}
      <div>
        <p className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] mb-2">Recursos por plano (Off / Incluído / Upsell)</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--color-text-muted)] text-xs uppercase tracking-wider">
                <th className="py-2 pr-3">Recurso</th>
                <th className="py-2 px-2">Preço upsell (R$)</th>
                {planosOrd.map((p) => <th key={p.tipo} className="py-2 px-2">{p.nome}</th>)}
              </tr>
            </thead>
            <tbody>
              {recursos.map((r) => (
                <tr key={r.key} className="border-t border-[var(--color-border)]">
                  <td className="py-2 pr-3 text-[var(--color-text)]">{r.nome}<span className="block text-[10px] text-[var(--color-text-muted)]">{r.key}</span></td>
                  <td className="py-2 px-2 w-28"><input type="number" step="0.01" min={0} className={inputCls} value={r.preco_upsell} onChange={(e) => setPreco(r.key, Number(e.target.value))} /></td>
                  {planosOrd.map((p) => (
                    <td key={p.tipo} className="py-2 px-2">
                      <select className={inputCls} value={modoDe(p.tipo, r.key)} onChange={(e) => setModo(p.tipo, r.key, e.target.value as MatrizRow['modo'])}>
                        {MODOS.map((m) => <option key={m} value={m}>{MODO_LABEL[m]}</option>)}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-[var(--color-text-muted)] mt-2">
          Conquistas seguem o recurso <strong>Jornada</strong> (vêm do jogo). “Preço upsell” só é cobrado quando o modo é <strong>Upsell</strong>.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={salvar} disabled={saving} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[var(--color-accent,#C97A8E)] disabled:opacity-50">
          {saving ? 'Salvando…' : 'Salvar planos'}
        </button>
        {msg && <span className="text-xs text-[#2A8B7A]">{msg}</span>}
        {err && <span className="text-xs text-[#C94A4A]">{err}</span>}
      </div>
    </div>
  )
}
