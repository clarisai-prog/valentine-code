'use client'

import { useState, useEffect } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { signoFromMmDd } from '@/lib/utils'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

function DateInput({ label, value, onChange, hint }: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  // Controlled as DD/MM display, stored as MM-DD
  const [display, setDisplay] = useState(() => {
    if (!value) return ''
    const [mm, dd] = value.split('-')
    return `${dd}/${mm}`
  })

  function handleChange(raw: string) {
    // Allow only digits and /
    const cleaned = raw.replace(/[^\d/]/g, '')
    setDisplay(cleaned)

    // Try to parse when complete: DD/MM
    const match = cleaned.match(/^(\d{2})\/(\d{2})$/)
    if (match) {
      const dd = match[1]
      const mm = match[2]
      onChange(`${mm}-${dd}`)
    } else if (!cleaned) {
      onChange('')
    }
  }

  function handleBlur() {
    // Auto-format: "1401" → "14/01"
    const digits = display.replace(/\D/g, '')
    if (digits.length === 4) {
      const dd = digits.slice(0, 2)
      const mm = digits.slice(2, 4)
      const formatted = `${dd}/${mm}`
      setDisplay(formatted)
      onChange(`${mm}-${dd}`)
    }
  }

  return (
    <div>
      <label className="block text-sm text-white/60 mb-1">{label}</label>
      <input
        type="text"
        inputMode="numeric"
        placeholder="DD/MM"
        maxLength={5}
        value={display}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
      />
      {hint && <p className="text-xs text-white/30 mt-1">{hint}</p>}
    </div>
  )
}

export default function Step1Casal({ data, update, onNext, onSaveDraft, saving }: Props) {
  const valid =
    data.nome_criador.trim().length > 0 &&
    data.nome_destinatario.trim().length > 0 &&
    data.marco_zero_data.length === 10 // YYYY-MM-DD

  // Auto-compute signos when nasc fields change
  useEffect(() => {
    const signo = signoFromMmDd(data.nasc_criador)
    if (signo !== data.signo_criador) update({ signo_criador: signo })
  }, [data.nasc_criador]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const signo = signoFromMmDd(data.nasc_destinatario)
    if (signo !== data.signo_destinatario) update({ signo_destinatario: signo })
  }, [data.nasc_destinatario]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <WizardShell
      step={1}
      totalSteps={6}
      oriMessage="Vamos começar com o que importa: vocês dois. Me conta um pouco sobre a história de vocês."
      onNext={onNext}
      onSaveDraft={onSaveDraft}
      nextDisabled={!valid}
      saving={saving}
    >
      <h2 className="text-xl font-bold text-white mb-6">Sobre vocês</h2>

      <div className="space-y-4">
        {/* Tipo de presente */}
        <div>
          <label className="block text-sm text-white/60 mb-2">Que tipo de presente é esse?</label>
          <div className="grid grid-cols-2 gap-2">
            {(['relacionamento', 'pedido_surpresa'] as const).map((tipo) => (
              <button
                key={tipo}
                onClick={() => update({ tipo_presente: tipo })}
                className={`rounded-xl py-2.5 text-sm font-medium transition ${
                  data.tipo_presente === tipo
                    ? 'bg-pink-500 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                }`}
              >
                {tipo === 'relacionamento' ? '💑 Relacionamento' : '💍 Pedido surpresa'}
              </button>
            ))}
          </div>
        </div>

        {/* Nomes */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-white/60 mb-1">Seu nome *</label>
            <input
              type="text"
              placeholder="Como você se chama"
              maxLength={100}
              value={data.nome_criador}
              onChange={(e) => update({ nome_criador: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Nome do(a) amado(a) *</label>
            <input
              type="text"
              placeholder="Nome do destinatário"
              maxLength={100}
              value={data.nome_destinatario}
              onChange={(e) => update({ nome_destinatario: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
            />
          </div>
        </div>

        {/* Datas de nascimento */}
        <div className="grid grid-cols-2 gap-3">
          <DateInput
            label="Sua data de nascimento"
            value={data.nasc_criador}
            onChange={(v) => update({ nasc_criador: v })}
            hint={data.signo_criador ? `✨ ${data.signo_criador}` : undefined}
          />
          <DateInput
            label={`Data de nasc. de ${data.nome_destinatario || 'amado(a)'}`}
            value={data.nasc_destinatario}
            onChange={(v) => update({ nasc_destinatario: v })}
            hint={data.signo_destinatario ? `✨ ${data.signo_destinatario}` : undefined}
          />
        </div>

        {/* Marco zero */}
        <div>
          <label className="block text-sm text-white/60 mb-1">
            Data em que tudo começou *
          </label>
          <input
            type="date"
            value={data.marco_zero_data}
            onChange={(e) => update({ marco_zero_data: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500/60 transition [color-scheme:dark]"
          />
          <p className="text-xs text-white/30 mt-1">
            Primeiro encontro, pedido, casamento — a data que marcou vocês.
          </p>
        </div>

        {/* Email destinatário (opcional) */}
        <div>
          <label className="block text-sm text-white/60 mb-1">
            E-mail do(a) {data.nome_destinatario || 'destinatário(a)'}{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <input
            type="email"
            placeholder="para@email.com"
            value={data.email_destinatario}
            onChange={(e) => update({ email_destinatario: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
          />
          <p className="text-xs text-white/30 mt-1">
            Se quiser, podemos avisá-lo(a) por e-mail também.
          </p>
        </div>
      </div>
    </WizardShell>
  )
}
