'use client'

import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { useAuth } from '@/hooks/useAuth'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  saving?: boolean
}

function WizardInput({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  readOnly = false,
  hint,
}: {
  label: string
  placeholder?: string
  value: string
  onChange?: (v: string) => void
  type?: string
  readOnly?: boolean
  hint?: string
}) {
  return (
    <div>
      <label
        className="block text-xs font-medium uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}
      >
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        readOnly={readOnly}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        maxLength={100}
        className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
        style={{
          backgroundColor: readOnly ? 'var(--wiz-border)' : 'var(--wiz-input-bg)',
          borderColor: 'var(--wiz-border)',
          color: 'var(--wiz-text)',
          opacity: readOnly ? 0.7 : 1,
        }}
        onFocus={(e) => {
          if (!readOnly) e.currentTarget.style.borderColor = 'var(--wiz-rose)'
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--wiz-border)'
        }}
      />
      {hint && (
        <p className="mt-1 text-xs" style={{ color: 'var(--wiz-muted)' }}>{hint}</p>
      )}
    </div>
  )
}

export default function Step1Criador({ data, update, onNext, saving }: Props) {
  const { email } = useAuth()
  const valid = data.nome_criador.trim().length >= 2

  return (
    <WizardShell
      step={1}
      totalSteps={8}
      oriMessage="Olá! Vou te ajudar a criar um presente inesquecível. Começa me dizendo seu nome — é assim que vou te chamar durante toda essa jornada."
      onNext={onNext}
      nextDisabled={!valid}
      saving={saving}
      nextLabel="Próximo →"
    >
      {/* Heading */}
      <div className="mb-8">
        <h1
          className="font-display font-bold mb-2"
          style={{
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            color: 'var(--wiz-text)',
            lineHeight: 1.2,
          }}
        >
          Vamos criar um presente{' '}
          <span
            style={{
              fontFamily: 'Dancing Script, cursive',
              color: 'var(--wiz-rose)',
              fontSize: '1.15em',
            }}
          >
            inesquecível?
          </span>
        </h1>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          Em poucos minutos, você vai criar uma experiência única para quem você ama.
        </p>
      </div>

      <div className="space-y-5">
        <WizardInput
          label="Seu nome *"
          placeholder="Como você se chama?"
          value={data.nome_criador}
          onChange={(v) => update({ nome_criador: v })}
        />

        <WizardInput
          label="Seu e-mail"
          value={email ?? data.email_destinatario}
          readOnly
          hint="Você receberá o link do presente neste e-mail."
        />

        {/* Tipo de presente */}
        <div>
          <label
            className="block text-xs font-medium uppercase tracking-wide mb-2"
            style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}
          >
            Que tipo de presente é esse?
          </label>
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'relacionamento', label: '💑 Para o meu amor' },
              { id: 'pedido_surpresa', label: '💍 Um pedido especial' },
            ] as const).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => update({ tipo_presente: id })}
                className="py-3 px-4 rounded-xl text-sm font-medium border transition-all duration-200"
                style={{
                  backgroundColor: data.tipo_presente === id
                    ? 'var(--wiz-rose-light)'
                    : 'var(--wiz-input-bg)',
                  borderColor: data.tipo_presente === id
                    ? 'var(--wiz-rose)'
                    : 'var(--wiz-border)',
                  color: data.tipo_presente === id
                    ? 'var(--wiz-rose-dark)'
                    : 'var(--wiz-muted)',
                  fontWeight: data.tipo_presente === id ? 600 : 400,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </WizardShell>
  )
}
