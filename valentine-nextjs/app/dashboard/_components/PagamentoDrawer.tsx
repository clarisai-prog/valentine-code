'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Copy, Check, Timer, CreditCard } from 'lucide-react'
import TildaIcon from '@/components/ui/TildaIcon'

interface Props {
  presenteId: string
  planoTipo: 1 | 2 | 3 | null
  nomeDestinatario: string
  onClose: () => void
  onPaid?: () => void
}

interface PixData {
  qr_code: string
  qr_code_text: string
  transacao_id: string
  expiresAt?: string
}

interface ConfirmacaoData {
  link_hash: string
  codigo_protecao: string
  transacao_id: string
}

export default function PagamentoDrawer({ presenteId, planoTipo, nomeDestinatario, onClose, onPaid }: Props) {
  const [taxId, setTaxId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pixData, setPixData] = useState<PixData | null>(null)
  const [confirmacao, setConfirmacao] = useState<ConfirmacaoData | null>(null)
  const [copiado, setCopiado] = useState(false)

  const handlePay = async () => {
    if (!taxId || taxId.replace(/\D/g, '').length < 11) {
      setError('Digite um CPF/CNPJ válido')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const body = {
        presenteId,
        planoTipo: planoTipo || 2,
        metodo: 'pix',
        taxId: taxId.replace(/\D/g, ''),
      }
      const res = await fetch('/api/pagbank/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao iniciar pagamento')

      if (json.pixQrCodeUrl) {
        setPixData({
          qr_code: json.pixQrCodeUrl,
          qr_code_text: json.pixCopyPaste,
          transacao_id: json.orderId,
          expiresAt: json.expiresAt,
        })
        pollPagamento(json.orderId)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }

  const buscarConfirmacao = useCallback(async (transacaoId: string): Promise<ConfirmacaoData | null> => {
    try {
      const res = await fetch(`/api/pagbank/order/${transacaoId}`)
      const json = await res.json()
      if (json.link_hash && json.codigo_protecao) {
        return {
          link_hash: json.link_hash,
          codigo_protecao: json.codigo_protecao,
          transacao_id: transacaoId,
        }
      }
    } catch { /* ignore */ }
    return null
  }, [])

  useEffect(() => {
    if (!pixData) return
    const cleanup = pollPagamento(pixData.transacao_id)
    return cleanup
  }, [pixData])

  function pollPagamento(transacaoId: string) {
    let tentativas = 0
    const timer = setInterval(async () => {
      tentativas++
      if (tentativas > 60) { clearInterval(timer); return }
      const conf = await buscarConfirmacao(transacaoId)
      if (conf) {
        clearInterval(timer)
        setConfirmacao(conf)
        onPaid?.()
      }
    }, 5000)
    return () => clearInterval(timer)
  }

  function copiarPix() {
    if (!pixData) return
    navigator.clipboard.writeText(pixData.qr_code_text)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.25 }}
        className="w-full sm:max-w-md sm:rounded-2xl max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--wiz-card)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 px-5 pt-5 pb-3 border-b flex items-center justify-between" style={{ backgroundColor: 'var(--wiz-card)', borderColor: 'var(--wiz-border)' }}>
          <div>
            <h3 className="font-display font-bold" style={{ color: 'var(--wiz-text)' }}>
              {confirmacao ? 'Presente ativo!' : pixData ? 'Pagamento PIX' : 'Ativar presente'}
            </h3>
            {!confirmacao && (
              <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                Para {nomeDestinatario}
              </p>
            )}
          </div>
          <button onClick={onClose} className="text-xl" style={{ color: 'var(--wiz-muted)' }}>×</button>
        </div>

        <div className="px-5 py-5">
          <AnimatePresence mode="wait">
            {/* ── Estado: Sucesso ── */}
            {confirmacao && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center text-center gap-4"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'var(--wiz-rose-light)', border: '2px solid var(--wiz-rose)' }}
                >
                  <Check size={28} strokeWidth={2.5} style={{ color: 'var(--wiz-rose)' }} />
                </div>
                <p className="font-bold text-lg" style={{ color: 'var(--wiz-text)' }}>
                  Pagamento confirmado!
                </p>
                <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                  Seu presente para {nomeDestinatario} está ativo.
                </p>
                <div className="w-full rounded-xl p-3 text-left" style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}>
                  <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Link</p>
                  <p className="text-sm font-mono break-all" style={{ color: 'var(--wiz-text)' }}>{confirmacao.link_hash}</p>
                </div>
                <button
                  onClick={onClose}
                  className="w-full py-3 rounded-xl font-semibold text-sm text-white"
                  style={{ backgroundColor: 'var(--wiz-rose)' }}
                >
                  Fechar
                </button>
              </motion.div>
            )}

            {/* ── Estado: PIX gerado ── */}
            {pixData && !confirmacao && (
              <motion.div
                key="pix"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="bg-white rounded-2xl p-3">
                  <img src={pixData.qr_code} alt="QR Code PIX" width={200} height={200} className="mx-auto" />
                </div>

                <button
                  onClick={copiarPix}
                  className="inline-flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl border transition"
                  style={{
                    borderColor: copiado ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    color: copiado ? 'var(--wiz-rose)' : 'var(--wiz-muted)',
                    backgroundColor: copiado ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                  }}
                >
                  {copiado ? <><Check size={13} /> Copiado!</> : <><Copy size={13} /> Copiar código PIX</>}
                </button>

                <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--wiz-muted)' }}>
                  <Timer size={12} />
                  Aguardando confirmação...
                </div>
              </motion.div>
            )}

            {/* ── Estado: Formulário ── */}
            {!pixData && !confirmacao && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="flex flex-col gap-4"
              >
                <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'var(--wiz-rose-light)', border: '1px solid var(--wiz-rose)' }}>
                  <TildaIcon name="present" size={24} className="text-rose-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>Ativar presente</p>
                    <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Escaneie o QR code PIX para liberar a surpresa</p>
                  </div>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>CPF/CNPJ (para o PagBank)</span>
                  <input
                    type="text"
                    placeholder="000.000.000-00"
                    value={taxId}
                    onChange={(e) => { setTaxId(e.target.value); setError(null) }}
                    className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all"
                    style={{
                      backgroundColor: 'var(--wiz-input-bg)',
                      borderColor: 'var(--wiz-border)',
                      color: 'var(--wiz-text)',
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                  />
                </label>

                {error && (
                  <div className="rounded-xl px-4 py-2" style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                <button
                  onClick={handlePay}
                  disabled={loading}
                  className="w-full py-3 rounded-xl font-semibold text-sm text-white transition disabled:opacity-50 inline-flex items-center justify-center gap-2"
                  style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.30)' }}
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Gerando PIX...
                    </>
                  ) : (
                    <>
                      <CreditCard size={16} />
                      Gerar PIX
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
