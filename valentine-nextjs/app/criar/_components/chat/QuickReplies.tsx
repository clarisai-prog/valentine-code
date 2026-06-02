'use client'

import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

export interface QuickReplyOption {
  id: string
  label: string
  desc?: string
  icon?: LucideIcon
}

interface Props {
  options: QuickReplyOption[]
  selectedId?: string
  onSelect: (id: string) => void
  reducedMotion?: boolean
  // 1 = cards empilhados (com descrição); 2 = grade compacta de 2 colunas.
  columns?: 1 | 2
}

// Respostas-rápidas no estilo WhatsApp: as escolhas viram botões dentro do chat,
// no lugar dos cards-formulário grandes. A Ori (apresentadora) faz a pergunta;
// estes são os atalhos de resposta.
export default function QuickReplies({ options, selectedId, onSelect, reducedMotion, columns = 1 }: Props) {
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.4, delay: 0.1 }}
      className={columns === 2 ? 'grid grid-cols-2 gap-2' : 'space-y-2.5'}
    >
      {options.map(({ id, label, desc, icon: Icon }) => {
        const ativo = selectedId === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-pressed={ativo}
            className={
              columns === 2
                ? 'flex items-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium border text-left transition-all hover:opacity-80'
                : 'w-full text-left rounded-xl px-5 py-4 border transition-all hover:opacity-80'
            }
            style={{
              background: ativo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
              borderColor: ativo ? 'var(--wiz-rose)' : 'var(--wiz-border)',
              color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)',
            }}
          >
            <div className="flex items-center gap-3">
              {Icon && <span style={{ color: ativo ? 'var(--wiz-rose)' : 'var(--wiz-rose)' }}><Icon className={columns === 2 ? 'w-4 h-4' : 'w-5 h-5'} /></span>}
              <div className="flex-1">
                <div className={columns === 2 ? 'text-xs font-medium' : 'text-sm font-semibold'} style={{ color: ativo ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>{label}</div>
                {desc && <div className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{desc}</div>}
              </div>
            </div>
          </button>
        )
      })}
    </motion.div>
  )
}
