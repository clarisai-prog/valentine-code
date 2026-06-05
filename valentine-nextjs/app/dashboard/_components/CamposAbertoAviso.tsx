'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, Sparkles } from 'lucide-react'

// Banner persistente: faixa não-bloqueante no card enquanto houver campos vazios.
export function CamposAbertoBanner({ campos, onAbrir }: { campos: string[]; onAbrir: () => void }) {
  if (campos.length === 0) return null
  const n = campos.length
  return (
    <button
      onClick={onAbrir}
      className="mt-3 w-full p-3 rounded-xl flex items-center gap-2.5 text-left transition hover:opacity-90"
      style={{ backgroundColor: '#FFF4E5', border: '1px solid #F0D199' }}
    >
      <AlertCircle size={18} className="flex-shrink-0" style={{ color: '#B8860B' }} />
      <span className="text-xs font-medium" style={{ color: '#8A6D1A' }}>
        {n} {n === 1 ? 'campo em aberto' : 'campos em aberto'} — toque para completar a experiência
      </span>
    </button>
  )
}

// Pop-up (modal) — usado em ações importantes (ativar, visualizar, revisar).
export function CamposAbertoModal({
  mensagem, campos, continuarLabel, onCompletar, onContinuar, onClose,
}: {
  mensagem: string
  campos: string[]
  /** Botão secundário (ex.: "Ativar mesmo assim"). Omitido → modal só informativo. */
  continuarLabel?: string
  onCompletar: () => void
  onContinuar?: () => void
  onClose: () => void
}) {
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center px-4" onClick={onClose} style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-2xl p-6 space-y-4"
          style={{ backgroundColor: 'var(--wiz-card)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--wiz-rose-light)' }}>
              <Sparkles size={20} style={{ color: 'var(--wiz-rose)' }} />
            </div>
            <h3 className="font-display font-bold text-lg" style={{ color: 'var(--wiz-text)' }}>
              Falta pouco para completar 💜
            </h3>
          </div>

          <p className="text-sm leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>{mensagem}</p>

          <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}>
            <p className="text-[11px] font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--wiz-muted)' }}>
              Ainda em aberto
            </p>
            <ul className="space-y-1.5">
              {campos.map((c) => (
                <li key={c} className="flex items-center gap-2 text-sm" style={{ color: 'var(--wiz-text)' }}>
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--wiz-rose)' }} />
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              onClick={onCompletar}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white transition hover:opacity-90"
              style={{ backgroundColor: 'var(--wiz-rose)' }}
            >
              Completar agora
            </button>
            {onContinuar && (
              <button
                onClick={onContinuar}
                className="w-full py-2.5 rounded-xl text-sm transition hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                {continuarLabel ?? 'Continuar mesmo assim'}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
