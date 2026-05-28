'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  open: boolean
  pagamentoId: string
  tipo: 'cancelamento' | 'reembolso'
  onClose: () => void
  onSubmitted: () => void
}

export default function DashboardSolicitacaoModal({ open, pagamentoId, tipo, onClose, onSubmitted }: Props) {
  const [motivo, setMotivo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const submit = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/pagamentos/${pagamentoId}/solicitar-acao`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo, motivo: motivo.trim() || undefined }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao enviar solicitação')
      setSuccess(true)
      onSubmitted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar')
    } finally {
      setLoading(false)
    }
  }

  const title = tipo === 'cancelamento' ? 'Solicitar cancelamento' : 'Solicitar reembolso'
  const description =
    tipo === 'cancelamento'
      ? 'Sua solicitação será analisada pela equipe. Se aprovada, o pagamento será cancelado e o valor não será cobrado.'
      : 'Sua solicitação será analisada pela equipe. Se aprovada, o valor será devolvido ao seu cartão/PIX em até 10 dias úteis.'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-full max-w-sm rounded-2xl p-6 shadow-2xl"
            style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {!success ? (
              <>
                <h2 className="font-bold text-lg mb-2" style={{ color: 'var(--wiz-text)' }}>{title}</h2>
                <p className="text-sm mb-4" style={{ color: 'var(--wiz-muted)' }}>{description}</p>

                {error && (
                  <div
                    role="alert"
                    className="mb-4 rounded-xl px-4 py-2 text-sm"
                    style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#DC2626' }}
                  >
                    {error}
                  </div>
                )}

                <label className="flex flex-col gap-1 mb-4">
                  <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Motivo (opcional)</span>
                  <textarea
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all resize-none"
                    style={{
                      backgroundColor: 'var(--wiz-input-bg)',
                      borderColor: 'var(--wiz-border)',
                      color: 'var(--wiz-text)',
                    }}
                  />
                </label>

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={onClose}
                    disabled={loading}
                    className="px-4 py-2 text-sm border rounded-lg transition-colors disabled:opacity-40"
                    style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
                  >
                    Fechar
                  </button>
                  <button
                    onClick={submit}
                    disabled={loading}
                    className="px-4 py-2 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 inline-flex items-center gap-2"
                    style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}
                  >
                    {loading && (
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    )}
                    Enviar solicitação
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center text-center gap-4 py-2">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(34,197,94,0.15)', border: '2px solid #16A34A' }}
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 10L8 14L16 6" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <p className="font-bold" style={{ color: 'var(--wiz-text)' }}>Solicitação enviada!</p>
                <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                  A equipe analisará em até 48h. Você será notificado por e-mail.
                </p>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-semibold rounded-lg"
                  style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}
                >
                  Fechar
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
