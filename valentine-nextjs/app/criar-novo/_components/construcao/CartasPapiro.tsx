'use client'

// Cartas em "papiro" — pele nova. A declaração é escrita em serifa (font-display)
// sobre uma linha flutuante, sem caixa pesada nem emoji. Reusa a sugestão de IA
// (/api/wizard/sugestao-carta) — lógica copiada do StepConstrucaoCartas, porque
// o wizard vivo não é tocado (a duplicação some no flip). Grava nos mesmos campos.

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
}

export default function CartasPapiro({ data, update, presenteId }: Props) {
  const [loading, setLoading] = useState<'abertura' | 'final' | null>(null)
  const [erro, setErro] = useState<{ tipo: string; msg: string } | null>(null)

  async function sugerir(tipo: 'abertura' | 'final') {
    if (!presenteId) return
    setLoading(tipo)
    setErro(null)
    try {
      const res = await fetch('/api/wizard/sugestao-carta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: presenteId, tipo }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao gerar sugestão')
      if (json.sugestao) {
        update(tipo === 'abertura' ? { carta_abertura_texto: json.sugestao } : { carta_final_texto: json.sugestao })
      }
    } catch (e) {
      setErro({ tipo, msg: e instanceof Error ? e.message : 'Erro' })
    } finally {
      setLoading(null)
    }
  }

  function bloco(opts: {
    tipo: 'abertura' | 'final'
    titulo: string
    sub: string
    texto: string
    onTexto: (v: string) => void
    assinatura: string
    onAssinatura: (v: string) => void
  }) {
    const { tipo, titulo, sub, texto, onTexto, assinatura, onAssinatura } = opts
    return (
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-xl" style={{ color: 'var(--wiz-text)' }}>{titulo}</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{sub}</p>
          </div>
          <button
            type="button"
            onClick={() => sugerir(tipo)}
            disabled={loading !== null || !presenteId}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-full border transition-all disabled:opacity-40 hover:-translate-y-0.5"
            style={{ borderColor: 'var(--wiz-rose)', color: 'var(--wiz-rose-dark)' }}
          >
            <Sparkles size={13} />
            {loading === tipo ? 'Pensando…' : 'Ori sugere'}
          </button>
        </div>

        {/* O papiro: serifa sobre uma linha, sem caixa */}
        <textarea
          rows={5}
          maxLength={5000}
          placeholder="Escreva do coração…"
          value={texto}
          onChange={(e) => onTexto(e.target.value)}
          className="w-full bg-transparent border-0 border-b outline-none resize-none font-display text-lg md:text-xl leading-relaxed py-2 transition-colors"
          style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)' }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
        />

        <div className="flex items-center justify-between gap-3">
          <input
            type="text"
            maxLength={100}
            placeholder={`Com amor, ${data.nome_criador || 'você'}`}
            value={assinatura}
            onChange={(e) => onAssinatura(e.target.value)}
            className="flex-1 bg-transparent border-0 outline-none text-sm italic"
            style={{ color: 'var(--wiz-muted)' }}
            aria-label={`Assinatura da carta de ${tipo}`}
          />
          <span className="text-xs flex-shrink-0" style={{ color: texto.length > 4800 ? '#D97706' : 'var(--wiz-muted)' }}>
            {texto.length}/5000
          </span>
        </div>

        <AnimatePresence>
          {erro?.tipo === tipo && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{erro.msg}</motion.p>
          )}
        </AnimatePresence>
      </section>
    )
  }

  return (
    <div className="space-y-9 py-2">
      {bloco({
        tipo: 'abertura',
        titulo: 'A carta de abertura',
        sub: 'Lida antes da experiência começar.',
        texto: data.carta_abertura_texto ?? '',
        onTexto: (v) => update({ carta_abertura_texto: v }),
        assinatura: data.carta_abertura_assinatura ?? '',
        onAssinatura: (v) => update({ carta_abertura_assinatura: v }),
      })}

      {/* Filete editorial entre as duas cartas — hairlines que se dissolvem + losango */}
      <div className="flex items-center gap-3 py-1" aria-hidden>
        <span className="h-px flex-1" style={{ background: 'linear-gradient(to right, transparent, var(--wiz-border))' }} />
        <span className="w-1.5 h-1.5 rotate-45 flex-shrink-0" style={{ background: 'var(--wiz-rose)', opacity: 0.55 }} />
        <span className="h-px flex-1" style={{ background: 'linear-gradient(to left, transparent, var(--wiz-border))' }} />
      </div>

      {bloco({
        tipo: 'final',
        titulo: 'A carta final',
        sub: 'Lida no encerramento da jornada.',
        texto: data.carta_final_texto ?? '',
        onTexto: (v) => update({ carta_final_texto: v }),
        assinatura: data.carta_final_assinatura ?? '',
        onAssinatura: (v) => update({ carta_final_assinatura: v }),
      })}
    </div>
  )
}
