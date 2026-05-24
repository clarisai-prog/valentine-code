'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WizardShell from '@/components/wizard/WizardShell'
import { TOTAL_STEPS, type WizardData, type MomentoTipo, type MomentoSubtipoPedido, type MomentoSubtipoData } from '@/hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  saving?: boolean
}

const OPCOES_PRINCIPAIS: { id: MomentoTipo; emoji: string; label: string; desc: string }[] = [
  {
    id: 'pedido_especial',
    emoji: '💍',
    label: 'Pedido especial',
    desc: 'Namoro, casamento, desculpas, reconciliação...',
  },
  {
    id: 'comemorar_data',
    emoji: '🎉',
    label: 'Comemorar uma data',
    desc: 'Aniversário, mêsversário, Dia dos Namorados...',
  },
  {
    id: 'outro',
    emoji: '✨',
    label: 'Outro momento',
    desc: 'Conta rapidamente o que torna isso especial',
  },
]

const SUB_PEDIDO: { id: MomentoSubtipoPedido; label: string }[] = [
  { id: 'namoro', label: '💌 Pedido de namoro' },
  { id: 'casamento', label: '💍 Proposta de casamento' },
  { id: 'desculpas', label: '🙏 Pedido de desculpas' },
  { id: 'reconciliacao', label: '🤝 Reconciliação' },
  { id: 'surpresa', label: '🎁 Surpresa especial' },
  { id: 'outro', label: '✏️ Outro' },
]

const SUB_DATA: { id: MomentoSubtipoData; label: string }[] = [
  { id: 'aniversario_namoro', label: '💑 Aniversário de namoro' },
  { id: 'mesversario', label: '📅 Mêsversário' },
  { id: 'aniversario_pessoa', label: '🎂 Aniversário dela(dele)' },
  { id: 'dia_namorados', label: '💝 Dia dos Namorados' },
  { id: 'primeira_viagem', label: '✈️ Primeira viagem juntos' },
  { id: 'data_especial', label: '📌 Data especial do casal' },
  { id: 'outro', label: '✏️ Outra data' },
]

function oriReacaoMomento(tipo: MomentoTipo | ''): string {
  switch (tipo) {
    case 'pedido_especial':
      return 'Entendi… então isso aqui precisa ser inesquecível.'
    case 'comemorar_data':
      return 'Agora quero entender qual capítulo da história de vocês estamos celebrando.'
    case 'outro':
      return 'Me conta rapidamente o que torna esse momento tão importante.'
    default:
      return 'Esse presente é para celebrar algo especial… ou mudar um momento importante?'
  }
}

export default function StepMomento({ data, update, onNext, onBack, saving }: Props) {
  const [mostrandoSub, setMostrandoSub] = useState(false)

  const tipo = data.momento_tipo
  const subtipo = data.momento_subtipo

  function selecionarTipo(t: MomentoTipo) {
    const novoTipo = tipo === t ? '' : t
    update({
      momento_tipo: novoTipo,
      momento_subtipo: '',
      momento_outro_texto: '',
    })
    setMostrandoSub(!!novoTipo)
  }

  function selecionarSub(s: string) {
    update({ momento_subtipo: subtipo === s ? '' : s })
  }

  const subOpcoes = tipo === 'pedido_especial' ? SUB_PEDIDO
    : tipo === 'comemorar_data' ? SUB_DATA
    : []

  const valid = tipo !== '' && (tipo === 'outro' ? data.momento_outro_texto.trim().length > 0 : subtipo !== '')

  return (
    <WizardShell
      step={1}
      totalSteps={TOTAL_STEPS}
      oriMessage={oriReacaoMomento(tipo)}
      onNext={onNext}
      onBack={onBack}
      nextDisabled={tipo !== 'outro' ? !valid : false}
      saving={saving}
      nextLabel="Continuar →"
    >
      <h2
        className="font-bold mb-6"
        style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
      >
        Esse presente é para{' '}
        <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
          celebrar
        </span>{' '}
        algo especial…
        <br />ou{' '}
        <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
          mudar
        </span>{' '}
        um momento importante?
      </h2>

      {/* Opções principais */}
      <div className="space-y-3 mb-6">
        {OPCOES_PRINCIPAIS.map(({ id, emoji, label, desc }) => {
          const ativo = tipo === id
          return (
            <button
              key={id}
              onClick={() => selecionarTipo(id)}
              className="w-full text-left rounded-xl px-5 py-4 border transition-all"
              style={{
                background: ativo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
              }}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{emoji}</span>
                <div className="flex-1">
                  <div
                    className="text-sm font-semibold"
                    style={{ color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}
                  >
                    {label}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
                    {desc}
                  </div>
                </div>
                <div
                  className="w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0"
                  style={{
                    borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    background: ativo ? 'var(--wiz-rose)' : 'transparent',
                  }}
                >
                  {ativo && <span className="text-white text-xs">✓</span>}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Sub-opções condicionais */}
      <AnimatePresence>
        {mostrandoSub && tipo !== 'outro' && subOpcoes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--wiz-muted)' }}>
              Qual desses momentos?
            </p>
            <div className="grid grid-cols-2 gap-2 mb-6">
              {subOpcoes.map(({ id, label }) => {
                const ativo = subtipo === id
                return (
                  <button
                    key={id}
                    onClick={() => selecionarSub(id)}
                    className="py-2.5 px-3 rounded-xl text-xs font-medium border text-left transition-all"
                    style={{
                      background: ativo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                      borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                      color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                      fontWeight: ativo ? 600 : 400,
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}

        {tipo === 'outro' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <label id="momento-outro-label" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
              Me conta rapidamente <span style={{ color: 'var(--wiz-rose)' }}>*</span>
            </label>
            <input
              type="text"
              placeholder="Ex: uma despedida, um reencontro, um sonho realizado..."
              maxLength={200}
              value={data.momento_outro_texto}
              onChange={(e) => update({ momento_outro_texto: e.target.value })}
              className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all mb-2"
              style={{
                background: 'var(--wiz-input-bg)',
                border: '1.5px solid var(--wiz-border)',
                color: 'var(--wiz-text)',
              }}
              aria-required="true"
              aria-invalid={data.momento_outro_texto.trim().length === 0}
              aria-describedby="momento-outro-label momento-outro-erro"
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
            {data.momento_outro_texto.trim().length === 0 && (
              <p id="momento-outro-erro" className="text-xs mb-6" role="alert" style={{ color: 'var(--wiz-rose)' }}>
                Descreva o momento para continuarmos.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </WizardShell>
  )
}
