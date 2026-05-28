'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Timer } from 'lucide-react'
import WizardShell from '@/app/criar/_components/WizardShell'
import { TOTAL_STEPS } from '@/app/criar/_hooks/useWizard'
import type { WizardData } from '@/app/criar/_hooks/useWizard'
import { PLANO_PRECOS, PLANO_NOMES, ADDON_PRECOS, PLANO_INCLUI_ADDONS } from '@/lib/presente/presenteConfig'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import type { MpBrickApi } from '@/app/criar/_components/MpBrickContainer'
import CheckoutTrustFooter from '@/components/checkout/CheckoutTrustFooter'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
  brickApiRef: React.RefObject<MpBrickApi | null>
}

interface OrderData {
  orderId: string
  paymentId: string | null
  status: string
  total: number
  desconto: number
  qrCode: string | null
  qrCodeBase64: string | null
  ticketUrl: string | null
}

export default function StepCheckout({ data, presenteId, onBack, onSaveDraft, saving, brickApiRef }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix')
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [descontoAplicado, setDescontoAplicado] = useState<number | null>(null)
  const [cupomAplicadoMsg, setCupomAplicadoMsg] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [orderData, setOrderData] = useState<OrderData | null>(null)
  const [challengeUrl, setChallengeUrl] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  const oriMsg = useOriReacoes('checkout', data.momento_tipo)

  // Sincroniza callbacks do Brick de cartão com o container persistente
  useEffect(() => {
    const api = brickApiRef?.current
    if (!api) return
    api.setOnSubmit(async (cardData) => {
      await iniciarPagamento(cardData)
    })
    api.setOnError((err) => {
      if (err.message === '__CLOSE_BRICK__') {
        api.setVisible(false)
        return
      }
      setError(err.message ?? 'Erro no formulário de cartão')
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brickApiRef, presenteId, customerEmail, metodo, cupomCodigo, descontoAplicado, data.plano_tipo, data.addon_jornada, data.addon_ceu_estelar, data.addon_momento_final])

  // Listener para 3DS Challenge
  useEffect(() => {
    if (!challengeUrl) return
    const handler = (e: MessageEvent) => {
      if (e.data?.status === 'COMPLETE') {
        setChallengeUrl(null)
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [challengeUrl])

  // Polling de status (PIX e cartão pós-challenge)
  useEffect(() => {
    if (!orderData) return
    const terminal = ['approved', 'processed', 'accredited', 'rejected', 'cancelled', 'refunded', 'charged_back', 'expired', 'failed']
    if (terminal.includes(orderData.status)) return

    let tentativas = 0
    const EXPIRA_EM = metodo === 'pix' ? 360 : 120 // PIX 30min | Cartão 10min
    const timer = setInterval(async () => {
      tentativas++
      if (tentativas > EXPIRA_EM) {
        clearInterval(timer)
        if (metodo === 'pix') {
          setError('PIX expirado. Gere um novo código.')
          setOrderData(null)
        }
        return
      }
      try {
        const res = await fetch(`/api/mercadopago/order/${orderData.orderId}`)
        if (!res.ok) return
        const json = await res.json()
        const newStatus = json.paymentStatus ?? json.status
        if (newStatus && newStatus !== orderData.status) {
          setOrderData((prev) => prev ? { ...prev, status: newStatus } : null)
          if (['approved', 'processed', 'accredited'].includes(newStatus)) {
            clearInterval(timer)
          } else if (['rejected', 'cancelled', 'refunded', 'charged_back', 'expired', 'failed'].includes(newStatus)) {
            clearInterval(timer)
            setError('Pagamento não aprovado. Tente novamente.')
            setOrderData(null)
          }
        }
      } catch {
        // ignora erros de rede no polling
      }
    }, 5000)
    return () => clearInterval(timer)
  }, [orderData, metodo])

  // ── Resumo ────────────────────────────────────────────────────────────────
  const base = PLANO_PRECOS[data.plano_tipo] ?? PLANO_PRECOS[2]
  const inclusos = PLANO_INCLUI_ADDONS[data.plano_tipo] ?? []

  const extras: { label: string; valor: number }[] = []
  if (data.addon_jornada && !inclusos.includes('jornada'))
    extras.push({ label: 'Jornada Jogável', valor: ADDON_PRECOS.jornada })
  if (data.addon_ceu_estelar && !inclusos.includes('ceu_estelar'))
    extras.push({ label: 'Céu Estelar', valor: ADDON_PRECOS.ceu_estelar })
  if (data.addon_momento_final && !inclusos.includes('momento_final'))
    extras.push({ label: 'Momento Final', valor: ADDON_PRECOS.momento_final })

  const totalExtras = extras.reduce((s, e) => s + e.valor, 0)
  const subtotal = base + totalExtras
  const total = subtotal - (descontoAplicado ?? 0)

  // ── Cupom ─────────────────────────────────────────────────────────────────
  async function aplicarCupom() {
    setCupomAplicadoMsg(null)
    setDescontoAplicado(null)
    if (!cupomCodigo.trim()) return
    try {
      const res = await fetch('/api/cupom/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: cupomCodigo.trim(), planoTipo: data.plano_tipo, valorOriginal: subtotal }),
      })
      const json = await res.json()
      if (!res.ok || !json.valido) {
        setCupomAplicadoMsg(json.mensagem ?? 'Cupom inválido') // Bug #8 corrigido
        return
      }
      setDescontoAplicado(json.valorDesconto ?? 0)            // Bug #1 corrigido
      setCupomAplicadoMsg(`Cupom aplicado: -R$ ${(json.valorDesconto ?? 0).toFixed(2)}`) // Bug #1 corrigido
    } catch {
      setCupomAplicadoMsg('Erro ao validar cupom')
    }
  }

  // ── Pagamento ───────────────────────────────────────────────────────────
  async function iniciarPagamento(cardData?: {
    token?: string
    brand?: string
    type?: string
    installments?: number
    payerEmail?: string
    payerIdentificationType?: string
    payerIdentificationNumber?: string
  }) {
    if (!presenteId) return
    if (!customerEmail.trim()) {
      setError('E-mail é obrigatório')
      return
    }
    setLoading(true)
    setError(null)
    setOrderData(null)
    setChallengeUrl(null)
    try {
      const res = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presenteId,
          planoTipo: data.plano_tipo,
          addJornada: data.addon_jornada,
          addCeuEstelar: data.addon_ceu_estelar,
          addMomentoFinal: data.addon_momento_final,
          metodo,
          cupomCodigo: cupomCodigo.trim() || undefined,
          customerName: customerName.trim() || undefined,
          customerEmail: customerEmail.trim(),
          ...(cardData?.token ? { cardToken: cardData.token } : {}),
          ...(cardData?.brand ? { cardBrand: cardData.brand } : {}),
          ...(cardData?.type ? { cardType: cardData.type } : {}),
          ...(cardData?.installments ? { installments: cardData.installments } : {}),
          ...(cardData?.payerEmail ? { payerEmail: cardData.payerEmail } : {}),
          ...(cardData?.payerIdentificationType && cardData?.payerIdentificationNumber
            ? { payerIdentification: { type: cardData.payerIdentificationType, number: cardData.payerIdentificationNumber } }
            : {}),
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao criar checkout')

      setOrderData({
        orderId: json.orderId,
        paymentId: json.paymentId ?? null,
        status: json.status,
        total: json.total ?? total,
        desconto: json.desconto ?? (descontoAplicado ?? 0),
        qrCode: json.qrCode ?? null,         // Bug #3 + #6 corrigido
        qrCodeBase64: json.qrCodeBase64 ?? null, // Bug #3 + #6 corrigido
        ticketUrl: json.ticketUrl ?? null,
      })

      // PIX: QR exibido inline — não usa mais o overlay do MpBrickContainer
      // Cartão: fecha o overlay após submissão
      if (metodo === 'cartao') {
        brickApiRef.current?.setVisible(false)
      }

      if (json.challengeUrl && json.status === 'action_required') {
        setChallengeUrl(json.challengeUrl)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }

  function copiarPix() {
    if (!orderData?.qrCode) return
    navigator.clipboard.writeText(orderData.qrCode)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const pagamentoAprovado = orderData && ['approved', 'processed', 'accredited'].includes(orderData.status)

  const inputStyle = {
    backgroundColor: 'var(--wiz-input-bg)',
    borderColor: 'var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  return (
    <WizardShell
      step={TOTAL_STEPS}
      totalSteps={TOTAL_STEPS}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      saving={saving}
      oriMessage={oriMsg}
    >
      <div className="space-y-6">
        {/* Resumo do pedido */}
        <div
          className="rounded-2xl p-5 space-y-3"
          style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
            Resumo do pedido
          </p>
          <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-text)' }}>
            <span>{PLANO_NOMES[data.plano_tipo]}</span>
            <span>R$ {base.toFixed(2)}</span>
          </div>
          {extras.map((e) => (
            <div key={e.label} className="flex justify-between text-sm" style={{ color: 'var(--wiz-text)' }}>
              <span>{e.label}</span>
              <span>+ R$ {e.valor.toFixed(2)}</span>
            </div>
          ))}
          {descontoAplicado && descontoAplicado > 0 && (
            <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-rose)' }}>
              <span>Desconto</span>
              <span>- R$ {descontoAplicado.toFixed(2)}</span>
            </div>
          )}
          <div className="border-t pt-3 flex justify-between font-semibold" style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)' }}>
            <span>Total</span>
            <span>R$ {total.toFixed(2)}</span>
          </div>
        </div>

        {/* ── QR Code PIX (inline, sem overlay) ── */}
        {orderData && !pagamentoAprovado && (orderData.qrCodeBase64 || orderData.qrCode || orderData.ticketUrl) && (
          <div
            className="rounded-2xl p-5 space-y-4 flex flex-col items-center"
            style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
          >
            <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
              Escaneie o QR code PIX
            </p>

            {orderData.qrCodeBase64 ? (
              <div className="bg-white rounded-2xl p-3">
                <img
                  src={`data:image/png;base64,${orderData.qrCodeBase64}`}
                  alt="QR Code PIX"
                  width={200}
                  height={200}
                  className="mx-auto"
                />
              </div>
            ) : orderData.ticketUrl ? (
              <a
                href={orderData.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm underline"
                style={{ color: 'var(--wiz-rose)' }}
              >
                Visualizar QR Code no Mercado Pago
              </a>
            ) : null}

            {orderData.qrCode && (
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
            )}

            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--wiz-muted)' }}>
              <Timer size={12} />
              Aguardando confirmação...
            </div>
          </div>
        )}

        {/* ── Cartão em processamento ── */}
        {orderData && !pagamentoAprovado && !orderData.qrCodeBase64 && !orderData.qrCode && !orderData.ticketUrl && (
          <div
            className="rounded-2xl p-5 text-center space-y-2"
            style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
          >
            <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
              Processando pagamento...
            </p>
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
              Aguarde enquanto confirmamos com a operadora.
            </p>
          </div>
        )}

        {/* ── Seus dados + forma de pagamento (só antes de criar order) ── */}
        {!orderData && (
          <>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
                Seus dados
              </p>
              <input
                type="text"
                placeholder="Nome completo"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                style={inputStyle}
              />
              <input
                type="email"
                placeholder="seu@email.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                style={inputStyle}
              />
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
                Forma de pagamento
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setMetodo('pix')}
                  className="flex-1 rounded-xl py-2.5 text-sm border transition"
                  style={{
                    borderColor: metodo === 'pix' ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    backgroundColor: metodo === 'pix' ? 'rgba(201,122,142,0.08)' : 'var(--wiz-card)',
                    color: metodo === 'pix' ? 'var(--wiz-rose)' : 'var(--wiz-text)',
                  }}
                >
                  PIX
                </button>
                <button
                  onClick={() => setMetodo('cartao')}
                  className="flex-1 rounded-xl py-2.5 text-sm border transition"
                  style={{
                    borderColor: metodo === 'cartao' ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                    backgroundColor: metodo === 'cartao' ? 'rgba(201,122,142,0.08)' : 'var(--wiz-card)',
                    color: metodo === 'cartao' ? 'var(--wiz-rose)' : 'var(--wiz-text)',
                  }}
                >
                  Cartão
                </button>
              </div>

              {/* Botão abre overlay do Brick de cartão */}
              {metodo === 'cartao' && (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (!customerEmail.trim()) { setError('E-mail é obrigatório'); return }
                    brickApiRef.current?.setAmount(total)
                    brickApiRef.current?.setPayerEmail(customerEmail) // Bug #4 corrigido
                    brickApiRef.current?.setVisible(true)
                  }}
                  disabled={loading || !presenteId}
                  className="w-full rounded-xl py-3.5 font-semibold text-sm transition disabled:opacity-50"
                  style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
                >
                  Pagar com cartão R$ {total.toFixed(2)}
                </motion.button>
              )}
            </div>

            {/* Cupom */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Cupom de desconto"
                  value={cupomCodigo}
                  onChange={(e) => setCupomCodigo(e.target.value)}
                  className="flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none"
                  style={inputStyle}
                />
                <button
                  onClick={aplicarCupom}
                  className="px-4 py-2.5 rounded-xl text-sm border transition"
                  style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
                >
                  Aplicar
                </button>
                <button
                  onClick={() => { setCupomCodigo(''); setDescontoAplicado(null); setCupomAplicadoMsg(null) }}
                  className="px-4 py-2.5 rounded-xl text-sm border transition"
                  style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
                >
                  Limpar
                </button>
              </div>
              {cupomAplicadoMsg && (
                <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{cupomAplicadoMsg}</p>
              )}
            </div>
          </>
        )}

        {/* Erro */}
        {error && (
          <div className="rounded-xl p-3 text-sm" style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#EF4444' }}>
            {error}
          </div>
        )}

        {/* Sucesso */}
        {pagamentoAprovado && (
          <div className="rounded-xl p-4 text-center text-sm" style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: '#16A34A' }}>
            ♡ Pagamento confirmado! Seu presente foi liberado.
          </div>
        )}

        {/* 3DS Challenge iframe */}
        {challengeUrl && (
          <div className="space-y-3">
            <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
              Autenticação segura do banco
            </p>
            <iframe
              src={challengeUrl}
              className="w-full rounded-xl border"
              style={{ height: 420, borderColor: 'var(--wiz-border)' }}
              title="Autenticação 3DS"
            />
            <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
              Complete a verificação acima. Após concluir, seu pagamento será processado.
            </p>
          </div>
        )}

        {/* Botão PIX */}
        {!orderData && metodo === 'pix' && (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => iniciarPagamento()}
            disabled={loading || !presenteId || !customerEmail.trim()}
            className="w-full rounded-xl py-3.5 font-semibold text-sm transition disabled:opacity-50"
            style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}
          >
            {loading ? 'Preparando pagamento...' : `Pagar R$ ${total.toFixed(2)}`}
          </motion.button>
        )}

        {!orderData && (
          <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
            Pagamento processado com segurança pelo Mercado Pago.
          </p>
        )}

        {/* Trust Footer */}
        <CheckoutTrustFooter
          planName={PLANO_NOMES[data.plano_tipo]}
          planPrice={total}
          paymentMethod={metodo === 'cartao' ? 'card' : 'pix'}
          variant="full"
        />
      </div>
    </WizardShell>
  )
}
