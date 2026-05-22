'use client'

import { useState } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

export default function Step4Carta({ data, update, presenteId, onNext, onBack, onSaveDraft, saving }: Props) {
  const [loadingSugestao, setLoadingSugestao] = useState(false)
  const [sugestaoError, setSugestaoError] = useState<string | null>(null)

  const charCount = data.carta_texto.length
  const valid = charCount > 0 && charCount <= 5000

  async function pedirSugestao() {
    if (!presenteId) return
    setLoadingSugestao(true)
    setSugestaoError(null)
    try {
      const res = await fetch('/api/wizard/sugestao-carta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: presenteId, tipo: 'abertura' }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao gerar sugestão')
      if (json.sugestao) update({ carta_texto: json.sugestao })
    } catch (err) {
      setSugestaoError(err instanceof Error ? err.message : 'Erro ao gerar sugestão')
    } finally {
      setLoadingSugestao(false)
    }
  }

  return (
    <WizardShell
      step={4}
      totalSteps={6}
      oriMessage="A carta de abertura é o primeiro sentimento que ele(a) vai receber. Vai ser lacrada — só abre quando o presente for aberto."
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      nextDisabled={!valid}
      saving={saving}
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Carta de abertura</h2>
        <span className="text-xs text-white/30 bg-white/5 px-2 py-1 rounded-lg">🔒 Lacrada</span>
      </div>

      <div className="space-y-4">
        {/* Sugestão do Ori */}
        <div className="flex gap-2">
          <button
            onClick={pedirSugestao}
            disabled={loadingSugestao || !presenteId}
            className="flex-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-xl py-2.5 text-sm font-medium transition disabled:opacity-40"
          >
            {loadingSugestao ? '✦ Ori está pensando…' : '✦ Ori gera uma sugestão'}
          </button>
          {data.carta_texto && (
            <button
              onClick={pedirSugestao}
              disabled={loadingSugestao || !presenteId}
              className="bg-white/5 hover:bg-white/10 text-white/50 rounded-xl px-3 text-sm transition disabled:opacity-40"
              title="Nova sugestão"
            >
              ↺
            </button>
          )}
        </div>

        {sugestaoError && (
          <p className="text-xs text-red-400">{sugestaoError}</p>
        )}

        {!presenteId && (
          <p className="text-xs text-amber-400/70">
            Conclua as etapas anteriores para usar a sugestão do Ori.
          </p>
        )}

        {/* Textarea */}
        <div>
          <textarea
            rows={10}
            maxLength={5000}
            placeholder="Escreva do coração… ou use a sugestão do Ori como ponto de partida."
            value={data.carta_texto}
            onChange={(e) => update({ carta_texto: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition resize-none leading-relaxed"
          />
          <div className="flex justify-between mt-1">
            <span />
            <span className={`text-xs ${charCount > 4800 ? 'text-amber-400' : 'text-white/30'}`}>
              {charCount}/5000
            </span>
          </div>
        </div>

        {/* Assinatura */}
        <div>
          <label className="block text-sm text-white/60 mb-1">
            Assinatura{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <input
            type="text"
            maxLength={100}
            placeholder={`Com amor, ${data.nome_criador || 'você'}`}
            value={data.carta_assinatura}
            onChange={(e) => update({ carta_assinatura: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
          />
        </div>

        <p className="text-xs text-white/30 leading-relaxed">
          A carta só será lida quando {data.nome_destinatario || 'o destinatário'} abrir o presente
          pela primeira vez. Pode escrever sem medo.
        </p>
      </div>
    </WizardShell>
  )
}
