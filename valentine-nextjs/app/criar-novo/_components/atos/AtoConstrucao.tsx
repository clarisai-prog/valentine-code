'use client'

// Ato 3 — A Obra (narrativa P8–P9): fotos + música + cartas (papiro/IA) + Jornada (add-on)
// + Proposta (Momento Final, ex-Ato Universo — estado-zero). Subtabs com ícone + tato.
// Cartas usam a pele nova (CartasPapiro); Fotos/Música ainda reusam os sub do /criar
// (Fotos editorial entra na sequência). SEM PreviewVivo.
// Persist: construcao (gate autoritativo dos add-ons) → o page.tsx vai pro /checkout-novo.

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Image as ImageIcon, Music, PenLine, Gamepad2, Gem } from 'lucide-react'
import WizardShellNovo from '@/app/criar-novo/_components/WizardShellNovo'
import FotosEditorial from '@/app/criar-novo/_components/construcao/FotosEditorial'
import MusicaEditorial from '@/app/criar-novo/_components/construcao/MusicaEditorial'
import CartasPapiro from '@/app/criar-novo/_components/construcao/CartasPapiro'
import UpsellCardNovo from '@/app/criar-novo/_components/construcao/UpsellCardNovo'
import MomentoFinalFields from '@/app/criar/_components/upsells/MomentoFinalFields'
import { gerarPerguntaDefault } from '@/app/criar/_data/upsells'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const SUBTABS = [
  { id: 0, label: 'Fotos', icon: ImageIcon },
  { id: 1, label: 'Música', icon: Music },
  { id: 2, label: 'Cartas', icon: PenLine },
  { id: 3, label: 'Jornada', icon: Gamepad2 },
  { id: 4, label: 'Proposta', icon: Gem },
]
const ULTIMA = SUBTABS.length - 1

export default function AtoConstrucao({ data, update, presenteId, onNext, onBack, onSaveDraft, saving }: Props) {
  const [subStep, setSubStep] = useState(0)

  function handleSubNext() {
    if (subStep < ULTIMA) setSubStep((s) => s + 1)
    else onNext()
  }
  function handleSubBack() {
    if (subStep > 0) setSubStep((s) => s - 1)
    else onBack()
  }

  // Momento Final (ex-Ato Universo): ligar semeia a pergunta default + labels.
  function toggleMomentoFinal() {
    if (data.addon_momento_final) {
      update({ addon_momento_final: false })
      return
    }
    update({
      addon_momento_final: true,
      momento_final_pergunta: data.momento_final_pergunta || gerarPerguntaDefault(data.momento_tipo, data.momento_subtipo, data.nome_destinatario),
      momento_final_label_sim: data.momento_final_label_sim || 'Sim',
      momento_final_label_nao: data.momento_final_label_nao || 'Não',
    })
  }

  const label = subStep === ULTIMA ? 'Finalizar e ir ao pagamento →' : 'Próxima →'

  return (
    <WizardShellNovo atoIndex={3} onBack={handleSubBack} onSaveDraft={onSaveDraft} saving={saving}>
      <div className="py-2 flex-1 flex flex-col gap-6">
        {/* Subtabs — ícone + tato (whileTap) */}
        <div className="flex gap-2">
          {SUBTABS.map(({ id, label, icon: Icon }) => {
            const on = subStep === id
            return (
              <motion.button
                key={id}
                onClick={() => setSubStep(id)}
                whileTap={{ scale: 0.95 }}
                className="flex-1 flex flex-col items-center gap-1 py-2.5 rounded-xl border transition-colors"
                style={{
                  background: on ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                  borderColor: on ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                  color: on ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                }}
              >
                <Icon size={16} strokeWidth={1.6} />
                <span className="text-[11px] font-medium">{label}</span>
              </motion.button>
            )
          })}
        </div>

        {/* Sub-etapa atual */}
        <AnimatePresence mode="wait">
          <motion.div
            key={subStep}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1"
          >
            {subStep === 0 && <FotosEditorial data={data} presenteId={presenteId} />}
            {subStep === 1 && <MusicaEditorial data={data} update={update} />}
            {subStep === 2 && <CartasPapiro data={data} update={update} presenteId={presenteId} />}
            {subStep === 3 && (
              <UpsellCardNovo
                tipo="jornada"
                data={data}
                ativo={data.addon_jornada}
                onToggle={() => update({ addon_jornada: !data.addon_jornada })}
              />
            )}
            {subStep === 4 && (
              <UpsellCardNovo
                tipo="momento_final"
                data={data}
                ativo={data.addon_momento_final}
                onToggle={toggleMomentoFinal}
              >
                <MomentoFinalFields data={data} update={update} />
              </UpsellCardNovo>
            )}
          </motion.div>
        </AnimatePresence>

        <motion.button
          onClick={handleSubNext}
          disabled={saving}
          whileTap={{ scale: 0.98 }}
          className="w-full rounded-xl py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50"
          style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
        >
          {saving ? 'Salvando…' : label}
        </motion.button>
      </div>
    </WizardShellNovo>
  )
}
