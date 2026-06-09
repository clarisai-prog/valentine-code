'use client'

// Upsell da pele nova — SEM preço. A narrativa não cobra no wizard: aqui só nasce
// o desejo (preview + toggle); o preço e a venda ficam no checkout (decoy data-driven).
// Reusa UPSELLS (emoji/título/copy) + UpsellPreview do /criar; omite a linha de preço.

import { motion } from 'framer-motion'
import { Gamepad2, Gem, Sparkles, Check, type LucideIcon } from 'lucide-react'
import UpsellPreviewNovo from '@/app/criar-novo/_components/construcao/UpsellPreviewNovo'
import { UPSELLS, type UpsellKey } from '@/app/criar/_data/upsells'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

// Ícone de linha por add-on — substitui o emoji do título (UPSELLS[tipo].emoji).
const UPSELL_ICONE: Record<UpsellKey, LucideIcon> = {
  jornada: Gamepad2,
  momento_final: Gem,
  ceu_estelar: Sparkles,
}

interface Props {
  tipo: UpsellKey
  data: WizardData
  ativo: boolean
  onToggle: () => void
  reducedMotion?: boolean
  children?: React.ReactNode
}

export default function UpsellCardNovo({ tipo, data, ativo, onToggle, reducedMotion, children }: Props) {
  const u = UPSELLS[tipo]
  const Icon = UPSELL_ICONE[tipo]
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
        <div className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0" style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}>
          <Icon size={20} strokeWidth={1.5} aria-hidden />
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-base" style={{ color: 'var(--wiz-text)' }}>{u.titulo}</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{u.ori}</p>
        </div>
      </div>

      <UpsellPreviewNovo tipo={tipo} ativo={ativo} data={data} />

      {/* Sem preço — a venda é no checkout. Aqui é só o desejo. */}
      {ativo ? (
        <div className="flex flex-col gap-2">
          <div
            className="rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
            style={{ backgroundColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)', border: '1.5px solid var(--wiz-rose)' }}
          >
            <Check size={15} strokeWidth={2.4} aria-hidden /> Vai na experiência
          </div>
          <button type="button" onClick={onToggle} className="text-xs py-1.5 transition hover:opacity-70" style={{ color: 'var(--wiz-muted)' }} aria-label={`Remover ${u.titulo}`}>
            Remover
          </button>
        </div>
      ) : (
        <motion.button
          type="button"
          onClick={onToggle}
          whileTap={reducedMotion ? undefined : { scale: 0.97 }}
          className="w-full rounded-xl py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
        >
          Quero incluir {u.titulo}
        </motion.button>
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
