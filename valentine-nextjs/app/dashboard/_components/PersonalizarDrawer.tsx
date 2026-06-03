'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  presenteId: string
  nomeDestinatario: string
  onClose: () => void
  onSaved?: () => void
}

const TABS = [
  { id: 'linha', label: 'Linha do Tempo' },
  { id: 'conquistas', label: 'Conquistas' },
  { id: 'cartas', label: 'Cartas' },
] as const

interface Marco {
  data_marco: string
  titulo_evento: string
  icone?: string
  ordem?: number
}

interface Conquista {
  titulo_conquista: string
  icone_url?: string | null
  is_personalizada?: boolean
}

export default function PersonalizarDrawer({ presenteId, nomeDestinatario, onClose, onSaved }: Props) {
  const [tab, setTab] = useState<typeof TABS[number]['id']>('linha')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Linha do tempo
  const [marcos, setMarcos] = useState<Marco[]>([])
  // Conquistas
  const [conquistas, setConquistas] = useState<Conquista[]>([])
  // Cartas
  const [cartaAbertura, setCartaAbertura] = useState('')
  const [cartaFinal, setCartaFinal] = useState('')

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--wiz-input-bg)',
    border: '1.5px solid var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  // Fetch dados ao abrir
  const fetchDados = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [resPresente, resLinha] = await Promise.all([
        fetch(`/api/presentes/${presenteId}`).then((r) => r.json()).catch(() => null),
        fetch(`/api/presentes/${presenteId}/resumo`).then((r) => r.json()).catch(() => null),
      ])

      if (resPresente?.presente) {
        // v2 canônico; fallback v1 só enquanto houver presentes não backfillados.
        setCartaAbertura(resPresente.presente.carta_abertura_texto ?? resPresente.presente.carta_texto ?? '')
        setCartaFinal(resPresente.presente.carta_final_texto ?? '')
      }

      // Tentar buscar linha do tempo e conquistas do resumo
      if (resLinha?.linha_tempo) {
        setMarcos(resLinha.linha_tempo.map((m: { data_marco: string; titulo_evento: string; icone: string | null }) => ({
          data_marco: m.data_marco,
          titulo_evento: m.titulo_evento,
          icone: m.icone ?? '❤️',
        })))
      }
      if (resLinha?.conquistas) {
        setConquistas(resLinha.conquistas.map((c: { titulo_conquista: string; icone_url: string | null; is_personalizada: boolean }) => ({
          titulo_conquista: c.titulo_conquista,
          icone_url: c.icone_url,
          is_personalizada: c.is_personalizada,
        })))
      }
    } catch {
      setError('Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }, [presenteId])

  useEffect(() => {
    fetchDados()
  }, [fetchDados])

  // ── Salvar tudo de uma vez ────────────────────────────────────────────────
  async function salvarTudo() {
    setSaving(true)
    try {
      const res = await fetch(`/api/presentes/${presenteId}/personalizar`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carta_abertura_texto: cartaAbertura,
          carta_final_texto: cartaFinal,
          linha_tempo: marcos.map((m, i) => ({
            data_marco: m.data_marco,
            titulo_evento: m.titulo_evento,
            icone: m.icone || '❤️',
            ordem: i,
          })),
          conquistas: conquistas.map((c) => ({
            titulo_conquista: c.titulo_conquista,
            icone_url: c.icone_url,
            is_personalizada: c.is_personalizada ?? true,
          })),
        }),
      })
      if (!res.ok) throw new Error('Erro ao salvar')
      onSaved?.()
    } catch {
      setError('Erro ao salvar alterações')
    } finally {
      setSaving(false)
    }
  }

  function addMarco() {
    if (marcos.length >= 12) return
    setMarcos((p) => [...p, { data_marco: '', titulo_evento: '', icone: '❤️' }])
  }

  function updateMarco(i: number, field: keyof Marco, val: string) {
    setMarcos((p) => p.map((m, idx) => idx === i ? { ...m, [field]: val } : m))
  }

  function removeMarco(i: number) {
    setMarcos((p) => p.filter((_, idx) => idx !== i))
  }

  function addConquista() {
    if (conquistas.length >= 8) return
    setConquistas((p) => [...p, { titulo_conquista: '', icone_url: '🏆' }])
  }

  function updateConquista(i: number, val: string) {
    setConquistas((p) => p.map((c, idx) => idx === i ? { ...c, titulo_conquista: val } : c))
  }

  function removeConquista(i: number) {
    setConquistas((p) => p.filter((_, idx) => idx !== i))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.25 }}
        className="w-full sm:max-w-lg sm:rounded-2xl max-h-[85vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--wiz-card)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 px-5 pt-5 pb-3 border-b flex items-center justify-between" style={{ backgroundColor: 'var(--wiz-card)', borderColor: 'var(--wiz-border)' }}>
          <div>
            <h3 className="font-display font-bold" style={{ color: 'var(--wiz-text)' }}>
              Personalizar
            </h3>
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
              Para {nomeDestinatario}
            </p>
          </div>
          <button onClick={onClose} className="text-xl" style={{ color: 'var(--wiz-muted)' }}>×</button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-5 pt-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex-1 py-2 rounded-xl text-xs font-medium border transition-all"
              style={{
                background: tab === t.id ? 'var(--wiz-rose-light)' : 'transparent',
                borderColor: tab === t.id ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                color: tab === t.id ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="px-5 pt-3">
            <p className="text-xs text-center" style={{ color: '#EF4444' }}>{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="px-5 py-12 text-center">
            <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin mx-auto mb-2" style={{ color: 'var(--wiz-rose)' }} />
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Carregando…</p>
          </div>
        )}

        {/* Content */}
        {!loading && (
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="px-5 py-4 space-y-4"
            >
              {tab === 'linha' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Marcos ({marcos.length}/12)</span>
                    <button
                      onClick={addMarco}
                      disabled={marcos.length >= 12}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium transition disabled:opacity-40"
                      style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
                    >
                      + Adicionar
                    </button>
                  </div>
                  <p className="text-[11px]" style={{ color: marcos.length > 0 && marcos.length < 4 ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)' }}>
                    Mín. 4 marcos para a linha do tempo aparecer no presente (máx. 12).
                  </p>
                  {marcos.map((m, i) => (
                    <div key={i} className="flex gap-2 items-start">
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          maxLength={50}
                          placeholder="Ex: Janeiro 2020"
                          value={m.data_marco}
                          onChange={(e) => updateMarco(i, 'data_marco', e.target.value)}
                          className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                          style={inputStyle}
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={10}
                            placeholder="Ícone"
                            value={m.icone}
                            onChange={(e) => updateMarco(i, 'icone', e.target.value)}
                            className="w-16 rounded-xl px-3 py-2 text-sm text-center outline-none"
                            style={inputStyle}
                          />
                          <input
                            type="text"
                            maxLength={300}
                            placeholder="Título do evento"
                            value={m.titulo_evento}
                            onChange={(e) => updateMarco(i, 'titulo_evento', e.target.value)}
                            className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
                            style={inputStyle}
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => removeMarco(i)}
                        className="text-xs px-2 py-2 rounded-lg mt-1"
                        style={{ color: 'var(--wiz-rose)' }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {marcos.length === 0 && (
                    <p className="text-xs text-center py-6" style={{ color: 'var(--wiz-muted)' }}>Nenhum marco ainda. Adicione o primeiro!</p>
                  )}
                  <button
                    onClick={salvarTudo}
                    disabled={saving}
                    className="w-full rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-40"
                    style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 12px rgba(201,122,142,0.30)' }}
                  >
                    {saving ? 'Salvando…' : 'Salvar tudo'}
                  </button>
                </div>
              )}

              {tab === 'conquistas' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Conquistas ({conquistas.length}/8)</span>
                    <button
                      onClick={addConquista}
                      disabled={conquistas.length >= 8}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium transition disabled:opacity-40"
                      style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
                    >
                      + Adicionar
                    </button>
                  </div>
                  {conquistas.map((c, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input
                        type="text"
                        maxLength={10}
                        placeholder="Ícone"
                        value={c.icone_url ?? '🏆'}
                        onChange={(e) => setConquistas((p) => p.map((cc, idx) => idx === i ? { ...cc, icone_url: e.target.value } : cc))}
                        className="w-16 rounded-xl px-3 py-2 text-sm text-center outline-none"
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        maxLength={200}
                        placeholder="Título da conquista"
                        value={c.titulo_conquista}
                        onChange={(e) => updateConquista(i, e.target.value)}
                        className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
                        style={inputStyle}
                      />
                      <button
                        onClick={() => removeConquista(i)}
                        className="text-xs px-2 py-2 rounded-lg"
                        style={{ color: 'var(--wiz-rose)' }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {conquistas.length === 0 && (
                    <p className="text-xs text-center py-6" style={{ color: 'var(--wiz-muted)' }}>Nenhuma conquista ainda. Adicione a primeira!</p>
                  )}
                  <button
                    onClick={salvarTudo}
                    disabled={saving}
                    className="w-full rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-40"
                    style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 12px rgba(201,122,142,0.30)' }}
                  >
                    {saving ? 'Salvando…' : 'Salvar tudo'}
                  </button>
                </div>
              )}

              {tab === 'cartas' && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      Carta de abertura
                    </label>
                    <textarea
                      rows={6}
                      maxLength={5000}
                      value={cartaAbertura}
                      onChange={(e) => setCartaAbertura(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none"
                      style={inputStyle}
                    />
                    <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{cartaAbertura.length}/5000</span>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      Carta final
                    </label>
                    <textarea
                      rows={6}
                      maxLength={5000}
                      value={cartaFinal}
                      onChange={(e) => setCartaFinal(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 text-sm outline-none resize-none"
                      style={inputStyle}
                    />
                    <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{cartaFinal.length}/5000</span>
                  </div>
                  <button
                    onClick={salvarTudo}
                    disabled={saving}
                    className="w-full rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-40"
                    style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 12px rgba(201,122,142,0.30)' }}
                  >
                    {saving ? 'Salvando…' : 'Salvar tudo'}
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>
    </div>
  )
}
