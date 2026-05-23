'use client'

import { useEffect } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { signoFromMmDd } from '@/lib/utils'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const TIPOS_RELACAO = [
  { id: 'namoro', label: '💑 Namoro' },
  { id: 'casamento', label: '💍 Casamento' },
  { id: 'amizade', label: '🤝 Amizade' },
  { id: 'familia', label: '👨‍👩‍👧 Família' },
  { id: 'outro', label: '✨ Outro' },
] as const

function WizardInput({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  hint,
  required,
}: {
  label: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  type?: string
  hint?: string
  required?: boolean
}) {
  return (
    <div>
      <label
        className="block text-xs font-medium uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}
      >
        {label}
        {required && <span style={{ color: 'var(--wiz-rose)' }}> *</span>}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={150}
        className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
        style={{
          backgroundColor: 'var(--wiz-input-bg)',
          borderColor: 'var(--wiz-border)',
          color: 'var(--wiz-text)',
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
      />
      {hint && (
        <p className="mt-1 text-xs" style={{ color: 'var(--wiz-muted)' }}>{hint}</p>
      )}
    </div>
  )
}

function DateInput({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  function handleChange(raw: string) {
    const cleaned = raw.replace(/[^\d/]/g, '')
    const match = cleaned.match(/^(\d{2})\/(\d{2})$/)
    if (match) onChange(`${match[2]}-${match[1]}`)
    else if (!cleaned) onChange('')
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, '')
    if (digits.length === 4) {
      const dd = digits.slice(0, 2)
      const mm = digits.slice(2, 4)
      e.target.value = `${dd}/${mm}`
      onChange(`${mm}-${dd}`)
    }
    e.currentTarget.style.borderColor = 'var(--wiz-border)'
  }

  const display = value ? (() => {
    const [mm, dd] = value.split('-')
    return `${dd}/${mm}`
  })() : ''

  return (
    <div>
      <label
        className="block text-xs font-medium uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}
      >
        {label}
      </label>
      <input
        type="text"
        inputMode="numeric"
        placeholder="DD/MM"
        maxLength={5}
        defaultValue={display}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
        style={{
          backgroundColor: 'var(--wiz-input-bg)',
          borderColor: 'var(--wiz-border)',
          color: 'var(--wiz-text)',
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
      />
      {hint && <p className="mt-1 text-xs" style={{ color: 'var(--wiz-rose)' }}>{hint}</p>}
    </div>
  )
}

export default function Step2Destinatario({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const valid =
    data.nome_destinatario.trim().length >= 2 &&
    data.marco_zero_data.length === 10

  useEffect(() => {
    const signo = signoFromMmDd(data.nasc_destinatario)
    if (signo !== data.signo_destinatario) update({ signo_destinatario: signo })
  }, [data.nasc_destinatario]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const signo = signoFromMmDd(data.nasc_criador)
    if (signo !== data.signo_criador) update({ signo_criador: signo })
  }, [data.nasc_criador]) // eslint-disable-line react-hooks/exhaustive-deps

  function setMeta(key: string, val: string) {
    update({ metadados_casal: { ...data.metadados_casal, [key]: val } })
  }

  return (
    <WizardShell
      step={2}
      totalSteps={8}
      oriMessage="Agora me fala de quem vai receber esse presente. Quanto mais detalhes você me der, mais especial a experiência vai ser!"
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      nextDisabled={!valid}
      saving={saving}
      nextLabel="Próximo →"
    >
      {/* Heading */}
      <div className="mb-7">
        <h1
          className="font-display font-bold mb-1.5"
          style={{
            fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)',
            color: 'var(--wiz-text)',
            lineHeight: 1.2,
          }}
        >
          Para quem é esse{' '}
          <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
            presente?
          </span>
        </h1>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          Preencha com carinho — cada detalhe personaliza a experiência.
        </p>
      </div>

      <div className="space-y-5">
        {/* Tipo de relação */}
        <div>
          <label
            className="block text-xs font-medium uppercase tracking-wide mb-2"
            style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}
          >
            Tipo de relação
          </label>
          <div className="flex flex-wrap gap-2">
            {TIPOS_RELACAO.map(({ id, label }) => {
              const selected = data.metadados_casal.tipo_relacao === id
              return (
                <button
                  key={id}
                  onClick={() => setMeta('tipo_relacao', id)}
                  className="px-3.5 py-2 rounded-full text-sm border transition-all duration-200"
                  style={{
                    backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                    borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                    fontWeight: selected ? 600 : 400,
                  }}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Nome do destinatário */}
        <WizardInput
          label="Nome do(a) amado(a)"
          placeholder="Nome de quem vai receber"
          value={data.nome_destinatario}
          onChange={(v) => update({ nome_destinatario: v })}
          required
        />

        {/* Apelido + chamada diária */}
        <div className="grid grid-cols-2 gap-3">
          <WizardInput
            label="Apelido carinhoso"
            placeholder="Ex: Mozão, Vida…"
            value={data.metadados_casal.apelido ?? ''}
            onChange={(v) => setMeta('apelido', v)}
          />
          <WizardInput
            label="Como chama no dia a dia?"
            placeholder="Ex: Amor, Bê…"
            value={data.metadados_casal.chamada_diaria ?? ''}
            onChange={(v) => setMeta('chamada_diaria', v)}
          />
        </div>

        {/* Data de nascimento do destinatário */}
        <DateInput
          label={`Data de nasc. de ${data.nome_destinatario || 'amado(a)'}`}
          value={data.nasc_destinatario}
          onChange={(v) => update({ nasc_destinatario: v })}
          hint={data.signo_destinatario ? `✨ ${data.signo_destinatario}` : undefined}
        />

        {/* Data de nasc. do criador (pode ter sido pulada no Step1) */}
        <DateInput
          label="Sua data de nascimento"
          value={data.nasc_criador}
          onChange={(v) => update({ nasc_criador: v })}
          hint={data.signo_criador ? `✨ ${data.signo_criador}` : undefined}
        />

        {/* Marco zero */}
        <div>
          <label
            className="block text-xs font-medium uppercase tracking-wide mb-1.5"
            style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}
          >
            Data em que tudo começou <span style={{ color: 'var(--wiz-rose)' }}>*</span>
          </label>
          <input
            type="date"
            value={data.marco_zero_data}
            onChange={(e) => update({ marco_zero_data: e.target.value })}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
              colorScheme: 'light',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
          <p className="mt-1 text-xs" style={{ color: 'var(--wiz-muted)' }}>
            Primeiro encontro, pedido, casamento — a data que marcou vocês.
          </p>
        </div>

        {/* E-mail do destinatário */}
        <WizardInput
          label="E-mail do(a) destinatário(a)"
          placeholder="para@email.com (opcional)"
          value={data.email_destinatario}
          onChange={(v) => update({ email_destinatario: v })}
          type="email"
          hint="Vamos notificá-lo(a) quando o presente estiver pronto."
        />
      </div>
    </WizardShell>
  )
}
