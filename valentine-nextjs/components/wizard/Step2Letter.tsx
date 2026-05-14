'use client'

import { WizardData } from '@/hooks/useWizard'
import WizardShell from './WizardShell'

interface Props {
  data: WizardData
  update: (p: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

export default function Step2Letter({ data, update, onNext, onBack }: Props) {
  const valid = data.letterText.trim().length >= 10

  return (
    <WizardShell
      step={2} totalSteps={6}
      title="Escreva sua carta 💌"
      subtitle="Essa é a mensagem principal da experiência."
      onBack={onBack}
      onNext={onNext}
      nextDisabled={!valid}
    >
      <div className="flex flex-col gap-5">
        {/* Tipo de carta */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'typewriter_letter', emoji: '⌨️', label: 'Digitada', desc: 'Letras aparecem uma a uma' },
            { id: 'sealed_letter',     emoji: '💌', label: 'Lacrada',  desc: 'Envelope que se abre' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => update({ letterType: t.id as WizardData['letterType'] })}
              className={`flex flex-col items-start gap-1 rounded-xl p-4 border-2 transition ${
                data.letterType === t.id
                  ? 'border-pink-500 bg-pink-500/20'
                  : 'border-white/10 hover:border-white/30'
              }`}
            >
              <span className="text-2xl">{t.emoji}</span>
              <span className="text-white font-medium text-sm">{t.label}</span>
              <span className="text-white/40 text-xs">{t.desc}</span>
            </button>
          ))}
        </div>

        {/* Texto da carta */}
        <div>
          <label className="text-white/60 text-sm mb-1 block">
            Sua mensagem <span className="text-white/30">({data.letterText.length}/1000)</span>
          </label>
          <textarea
            rows={8}
            maxLength={1000}
            placeholder="Escreva aqui o que você sente..."
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-pink-400 transition resize-none"
            value={data.letterText}
            onChange={(e) => update({ letterText: e.target.value })}
          />
        </div>
      </div>
    </WizardShell>
  )
}
