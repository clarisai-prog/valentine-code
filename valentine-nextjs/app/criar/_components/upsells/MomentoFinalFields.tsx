'use client'

import { inputClass, fieldStyle } from '@/app/criar/_components/fields/fieldStyles'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

// Campos do Momento Final (a proposta Sim/Não). Aparecem quando o add-on é
// ativado. Movido do StepExpansoes na Fase 4.
interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
}

export default function MomentoFinalFields({ data, update }: Props) {
  return (
    <>
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
          Pergunta que será feita no final <span style={{ color: 'var(--wiz-rose)' }}>*</span>
        </label>
        <input
          type="text"
          maxLength={200}
          placeholder="Quer namorar comigo?"
          value={data.momento_final_pergunta}
          onChange={(e) => update({ momento_final_pergunta: e.target.value })}
          className={inputClass}
          style={fieldStyle}
          aria-label="Pergunta do Momento Final"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            Botão &quot;Sim&quot;
          </label>
          <input
            type="text"
            maxLength={30}
            placeholder="Sim"
            value={data.momento_final_label_sim}
            onChange={(e) => update({ momento_final_label_sim: e.target.value })}
            className={inputClass}
            style={fieldStyle}
            aria-label="Texto do botão Sim"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            Botão &quot;Não&quot;
          </label>
          <input
            type="text"
            maxLength={30}
            placeholder="Não"
            value={data.momento_final_label_nao}
            onChange={(e) => update({ momento_final_label_nao: e.target.value })}
            className={inputClass}
            style={fieldStyle}
            aria-label="Texto do botão Não"
          />
        </div>
      </div>
    </>
  )
}
