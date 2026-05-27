'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
}

export default function StepConstrucaoCartas({ data, update, presenteId }: Props) {
  const [loadingAbertura, setLoadingAbertura] = useState(false)
  const [loadingFinal, setLoadingFinal] = useState(false)
  const [errorAbertura, setErrorAbertura] = useState<string | null>(null)
  const [errorFinal, setErrorFinal] = useState<string | null>(null)

  const aberturaTexto = data.carta_abertura_texto ?? ''
  const finalTexto = data.carta_final_texto ?? ''

  async function pedirSugestao(tipo: 'abertura' | 'final') {
    if (!presenteId) return
    const setLoading = tipo === 'abertura' ? setLoadingAbertura : setLoadingFinal
    const setError = tipo === 'abertura' ? setErrorAbertura : setErrorFinal
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/wizard/sugestao-carta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: presenteId, tipo }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao gerar sugestão')
      if (json.sugestao) {
        if (tipo === 'abertura') {
          update({ carta_abertura_texto: json.sugestao, carta_texto: json.sugestao })
        } else {
          update({ carta_final_texto: json.sugestao })
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    backgroundColor: 'var(--wiz-input-bg)',
    border: '1.5px solid var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  return (
    <div className="space-y-8">
      {/* Carta de Abertura */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-sm" style={{ color: 'var(--wiz-text)' }}>
              Carta de <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)' }}>abertura</span>
            </h3>
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Lida antes da experiência começar 🔒</p>
          </div>
          <button
            onClick={() => pedirSugestao('abertura')}
            disabled={loadingAbertura || !presenteId}
            className="text-xs px-3 py-2 rounded-xl border transition-all disabled:opacity-40"
            style={{ background: 'var(--wiz-ori-bg)', borderColor: 'var(--wiz-border)', color: 'var(--wiz-rose-dark)' }}
          >
            {loadingAbertura ? '✦ Pensando…' : '✦ Ori sugere'}
          </button>
        </div>

        <textarea
          rows={8}
          maxLength={5000}
          placeholder="Escreva do coração…"
          value={aberturaTexto}
          onChange={(e) => update({ carta_abertura_texto: e.target.value, carta_texto: e.target.value })}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none leading-relaxed"
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
        />
        <div className="flex justify-between mt-1">
          <AnimatePresence>
            {errorAbertura && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{errorAbertura}</motion.p>
            )}
          </AnimatePresence>
          <span className="text-xs ml-auto" style={{ color: aberturaTexto.length > 4800 ? '#D97706' : 'var(--wiz-muted)' }}>
            {aberturaTexto.length}/5000
          </span>
        </div>

        <div className="mt-3">
          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--wiz-muted)' }}>
            Assinatura <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <input
            type="text"
            maxLength={100}
            placeholder={`Com amor, ${data.nome_criador || 'você'}`}
            value={data.carta_abertura_assinatura ?? ''}
            onChange={(e) => update({ carta_abertura_assinatura: e.target.value, carta_assinatura: e.target.value })}
            className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
        </div>
      </div>

      {/* Carta Final */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-sm" style={{ color: 'var(--wiz-text)' }}>
              Carta <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)' }}>final</span>
            </h3>
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Lida no encerramento da jornada ✉️</p>
          </div>
          <button
            onClick={() => pedirSugestao('final')}
            disabled={loadingFinal || !presenteId}
            className="text-xs px-3 py-2 rounded-xl border transition-all disabled:opacity-40"
            style={{ background: 'var(--wiz-ori-bg)', borderColor: 'var(--wiz-border)', color: 'var(--wiz-rose-dark)' }}
          >
            {loadingFinal ? '✦ Pensando…' : '✦ Ori sugere'}
          </button>
        </div>

        <textarea
          rows={8}
          maxLength={5000}
          placeholder="A mensagem que ficará depois de toda a jornada…"
          value={finalTexto}
          onChange={(e) => update({ carta_final_texto: e.target.value })}
          className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all resize-none leading-relaxed"
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
        />
        <div className="flex justify-between mt-1">
          <AnimatePresence>
            {errorFinal && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{errorFinal}</motion.p>
            )}
          </AnimatePresence>
          <span className="text-xs ml-auto" style={{ color: finalTexto.length > 4800 ? '#D97706' : 'var(--wiz-muted)' }}>
            {finalTexto.length}/5000
          </span>
        </div>

        <div className="mt-3">
          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--wiz-muted)' }}>
            Assinatura <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <input
            type="text"
            maxLength={100}
            placeholder={`Com amor, ${data.nome_criador || 'você'}`}
            value={data.carta_final_assinatura ?? ''}
            onChange={(e) => update({ carta_final_assinatura: e.target.value })}
            className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
        </div>
      </div>
    </div>
  )
}
