'use client'

import { motion } from 'framer-motion'
import UpsellPreview from './UpsellPreview'
import { UPSELLS, type UpsellKey } from '@/app/criar/_data/upsells'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

// Card de oferta de um add-on. Fase 4: extraído do StepExpansoes e usado
// contextualmente (Universo: Céu Estelar + Momento Final; Construção: Jornada).
// `children` = campos extras que aparecem quando o add-on está ativo (ex.: a
// pergunta do Momento Final, a cidade do Céu Estelar).
interface Props {
  tipo: UpsellKey
  data: WizardData
  ativo: boolean
  onToggle: () => void
  reducedMotion?: boolean
  children?: React.ReactNode
}

export default function UpsellCard({ tipo, data, ativo, onToggle, reducedMotion, children }: Props) {
  const u = UPSELLS[tipo]
  return (
    <div
      className="rounded-2xl p-5 space-y-4"
      style={{
        backgroundColor: 'var(--wiz-card)',
        border: ativo ? '1.5px solid var(--wiz-rose)' : '1.5px solid var(--wiz-border)',
        boxShadow: '0 4px 24px rgba(201,122,142,0.08)',
      }}
    >
      <div className="flex items-start gap-3">
        <div className="text-3xl leading-none">{u.emoji}</div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-base" style={{ color: 'var(--wiz-text)' }}>{u.titulo}</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{u.ori}</p>
        </div>
      </div>

      <UpsellPreview tipo={tipo} ativo={ativo} data={data} />

      <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
        Adicionar por <span className="font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>+R${u.preco}</span>
      </p>

      {ativo ? (
        <div className="flex flex-col gap-2">
          <div
            className="rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
            style={{ backgroundColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)', border: '1.5px solid var(--wiz-rose)' }}
          >
            <span aria-hidden>✓</span> Incluído na experiência
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="text-xs py-1.5 transition hover:opacity-70"
            style={{ color: 'var(--wiz-muted)' }}
            aria-label={`Remover ${u.titulo}`}
          >
            Remover
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onToggle}
          className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
        >
          Adicionar {u.titulo}
        </button>
      )}

      {ativo && children && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={reducedMotion ? { duration: 0 } : undefined}
          className="space-y-4 overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </div>
  )
}
