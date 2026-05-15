'use client'

import { WizardData } from '@/hooks/useWizard'
import WizardShell from './WizardShell'

const THEMES = [
  { id: 'rose',   label: 'Rosa',    emoji: '🌹', bg: 'bg-rose-900/60'    },
  { id: 'purple', label: 'Roxo',    emoji: '💜', bg: 'bg-purple-900/60'  },
  { id: 'sepia',  label: 'Sépia',   emoji: '🍂', bg: 'bg-amber-900/60'   },
  { id: 'dark',   label: 'Dark',    emoji: '🌙', bg: 'bg-slate-900/60'   },
  { id: 'garden', label: 'Jardim',  emoji: '🌸', bg: 'bg-emerald-900/60' },
] as const

interface Props {
  data: WizardData
  update: (p: Partial<WizardData>) => void
  onNext: () => void
}

export default function Step1Identity({ data, update, onNext }: Props) {
  const valid = data.senderName.trim().length >= 2 && data.recipientName.trim().length >= 2

  return (
    <WizardShell
      step={1} totalSteps={6}
      title="Quem está criando?"
      subtitle="Esses nomes aparecem na experiência."
      onNext={onNext}
      nextDisabled={!valid}
    >
      <div className="flex flex-col gap-5">
        <div>
          <label className="text-white/60 text-sm mb-1 block">Seu nome</label>
          <input
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
            placeholder="Ex: Mariana"
            maxLength={80}
            value={data.senderName}
            onChange={(e) => update({ senderName: e.target.value })}
          />
        </div>
        <div>
          <label className="text-white/60 text-sm mb-1 block">Nome de quem vai receber</label>
          <input
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
            placeholder="Ex: Carlos"
            maxLength={80}
            value={data.recipientName}
            onChange={(e) => update({ recipientName: e.target.value })}
          />
        </div>

        <div>
          <label className="text-white/60 text-sm mb-1 block">
            Data do início do relacionamento{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <input
            type="date"
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition [color-scheme:dark]"
            value={data.relationshipDate}
            onChange={(e) => update({ relationshipDate: e.target.value })}
          />
        </div>
        <div>
          <label className="text-white/60 text-sm mb-1 block">
            Cidade onde se conheceram{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <input
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
            placeholder="Ex: São Paulo"
            maxLength={100}
            value={data.relationshipCity}
            onChange={(e) => update({ relationshipCity: e.target.value })}
          />
        </div>

        <div>
          <label className="text-white/60 text-sm mb-3 block">Escolha o tema</label>
          <div className="grid grid-cols-5 gap-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => update({ theme: t.id })}
                className={`flex flex-col items-center gap-1 rounded-xl p-2 border-2 transition ${
                  data.theme === t.id
                    ? 'border-pink-500 bg-pink-500/20'
                    : 'border-white/10 hover:border-white/30'
                }`}
              >
                <span className="text-2xl">{t.emoji}</span>
                <span className="text-white/60 text-xs">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </WizardShell>
  )
}
