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

  const inputStyle = {
    backgroundColor: 'var(--wiz-input-bg)',
    borderColor: 'var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  return (
    <WizardShell
      step={5}
      totalSteps={8}
      oriMessage="A carta de abertura é o primeiro sentimento que ele(a) vai receber. Vai ser lacrada — só abre quando o presente for aberto."
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      nextDisabled={!valid}
      saving={saving}
    >
      <div className="flex items-center justify-between mb-6">
        <h2
          className="font-display font-bold"
          style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
        >
          Carta de{' '}
          <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
            abertura
          </span>
        </h2>
        <span
          className="text-xs px-2 py-1 rounded-lg ml-3 flex-shrink-0"
          style={{ backgroundColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
        >
          🔒 Lacrada
        </span>
      </div>

      <div className="space-y-4">

        {/* Sugestão do Ori */}
        <div className="flex gap-2">
          <button
            onClick={pedirSugestao}
            disabled={loadingSugestao || !presenteId}
            className="flex-1 rounded-xl py-2.5 text-sm font-medium border transition-all duration-150 disabled:opacity-40"
            style={{
              backgroundColor: 'var(--wiz-ori-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-rose-dark)',
            }}
          >
            {loadingSugestao ? '✦ Ori está pensando…' : '✦ Ori gera uma sugestão'}
          </button>
          {data.carta_texto && (
            <button
              onClick={pedirSugestao}
              disabled={loadingSugestao || !presenteId}
              className="rounded-xl px-3 text-sm border transition-all duration-150 disabled:opacity-40"
              style={{
                backgroundColor: 'var(--wiz-input-bg)',
                borderColor: 'var(--wiz-border)',
                color: 'var(--wiz-muted)',
              }}
              title="Nova sugestão"
            >
              ↺
            </button>
          )}
        </div>

        {sugestaoError && (
          <p className="text-xs text-red-500">{sugestaoError}</p>
        )}

        {!presenteId && (
          <p className="text-xs" style={{ color: 'var(--wiz-gold)' }}>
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
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200 resize-none leading-relaxed"
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
          <div className="flex justify-end mt-1">
            <span
              className="text-xs"
              style={{ color: charCount > 4800 ? '#D97706' : 'var(--wiz-muted)' }}
            >
              {charCount}/5000
            </span>
          </div>
        </div>

        {/* Assinatura */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            Assinatura{' '}
            <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <input
            type="text"
            maxLength={100}
            placeholder={`Com amor, ${data.nome_criador || 'você'}`}
            value={data.carta_assinatura}
            onChange={(e) => update({ carta_assinatura: e.target.value })}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
          A carta só será lida quando {data.nome_destinatario || 'o destinatário'} abrir o presente
          pela primeira vez. Pode escrever sem medo.
        </p>

      </div>
    </WizardShell>
  )
}
