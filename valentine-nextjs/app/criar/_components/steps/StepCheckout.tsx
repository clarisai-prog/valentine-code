'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import { TOTAL_STEPS } from '@/app/criar/_hooks/useWizard'
import type { WizardData } from '@/app/criar/_hooks/useWizard'
import { PLANO_PRECOS, PLANO_NOMES, ADDON_PRECOS, PLANO_INCLUI_ADDONS } from '@/lib/presente/presenteConfig'
import { useOriReacoes } from '@/hooks/useOriReacoes'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

declare global {
  interface Window {
    MercadoPago?: new (key: string, options?: { locale?: string }) => {
      createCardToken: (params: Record<string, string>) => Promise<{ id: string }>
    }
  }
}

export default function StepCheckout({ data, presenteId, onBack, onSaveDraft, saving }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix')
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [descontoAplicado, setDescontoAplicado] = useState<number | null>(null)
  const [cupomAplicadoMsg, setCupomAplicadoMsg] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')

  // Cartão
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [cardholderName, setCardholderName] = useState('')
  const [cardCpf, setCardCpf] = useState('')
  const [mpReady, setMpReady] = useState(false)

  // Estado do pagamento criado
  const [orderData, setOrderData] = useState<{
    orderId: string
    status: string
    qrCode: string | null
    qrCodeBase64: string | null
    ticketUrl: string | null
    total: number
    desconto: number
  } | null>(null)

  const oriMsg = useOriReacoes('checkout', data.momento_tipo)

  // Carregar SDK Mercado Pago
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.MercadoPago) {
      setMpReady(true)
      return
    }
    if (document.getElementById('mercadopago-sdk')) return
    const script = document.createElement('script')
    script.id = 'mercadopago-sdk'
    script.src = 'https://sdk.mercadopago.com/js/v2'
    script.onload = () => setMpReady(true)
    document.body.appendChild(script)
  }, [])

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
        setCupomAplicadoMsg(json.error ?? 'Cupom inválido')
        return
      }
      setDescontoAplicado(json.desconto ?? 0)
      setCupomAplicadoMsg(`Cupom aplicado: -R$ ${(json.desconto ?? 0).toFixed(2)}`)
    } catch {
      setCupomAplicadoMsg('Erro ao validar cupom')
    }
  }

  // ── Tokenizar cartão ──────────────────────────────────────────────────────
  const tokenizarCartao = useCallback(async (): Promise<string> => {
    const publicKey = process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY
    if (!publicKey || !window.MercadoPago) {
      throw new Error('SDK do Mercado Pago não carregado')
    }
    const mp = new window.MercadoPago(publicKey, { locale: 'pt-BR' })

    const [month, year] = cardExpiry.split('/')
    const res = await mp.createCardToken({
      cardNumber: cardNumber.replace(/\s/g, ''),
      cardholderName: cardholderName.trim(),
      cardExpirationMonth: month?.trim() ?? '',
      cardExpirationYear: year?.trim() ?? '',
      securityCode: cardCvv.trim(),
      identificationType: 'CPF',
      identificationNumber: cardCpf.replace(/\D/g, ''),
    })
    return res.id
  }, [cardNumber, cardExpiry, cardCvv, cardholderName, cardCpf])

  // ── Pagamento ───────────────────────────────────────────────────────────
  async function iniciarPagamento() {
    if (!presenteId) return
    setLoading(true)
    setError(null)
    setOrderData(null)
    try {
      let cardToken: string | undefined
      if (metodo === 'cartao') {
        cardToken = await tokenizarCartao()
      }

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
          customerEmail: customerEmail.trim() || undefined,
          ...(cardToken ? { cardToken } : {}),
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao criar checkout')

      setOrderData({
        orderId: json.orderId,
        status: json.status,
        qrCode: json.qrCode ?? null,
        qrCodeBase64: json.qrCodeBase64 ?? null,
        ticketUrl: json.ticketUrl ?? null,
        total: json.total ?? total,
        desconto: json.desconto ?? (descontoAplicado ?? 0),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }

  function copiarPix() {
    if (orderData?.qrCode) {
      navigator.clipboard.writeText(orderData.qrCode)
      alert('Código PIX copiado!')
    }
  }

  const pagamentoPendente = orderData && ['pending', 'in_process'].includes(orderData.status)
  const pagamentoAprovado = orderData && orderData.status === 'approved'

  const inputStyle = {
    backgroundColor: 'var(--wiz-input-bg)',
    borderColor: 'var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  const cartaoValido =
    cardNumber.replace(/\s/g, '').length >= 13 &&
    /^\d{2}\/\d{2}$/.test(cardExpiry) &&
    cardCvv.length >= 3 &&
    cardholderName.trim().length > 0 &&
    cardCpf.replace(/\D/g, '').length === 11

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
          style={{
            backgroundColor: 'var(--wiz-card)',
            border: '1px solid var(--wiz-border)',
          }}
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

        {/* Seus dados */}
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

        {/* Método de pagamento */}
        {!orderData && (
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

            {/* Form de cartão */}
            {metodo === 'cartao' && (
              <div className="space-y-3">
                {!mpReady && (
                  <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                    Carregando formulário seguro...
                  </p>
                )}
                <input
                  type="text"
                  placeholder="Número do cartão"
                  value={cardNumber}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 19)
                    const parts = v.match(/.{1,4}/g)
                    setCardNumber(parts ? parts.join(' ') : v)
                  }}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                  style={inputStyle}
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="MM/AA"
                    value={cardExpiry}
                    onChange={(e) => {
                      let v = e.target.value.replace(/\D/g, '').slice(0, 4)
                      if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2)
                      setCardExpiry(v)
                    }}
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    placeholder="CVV"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none"
                    style={inputStyle}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Nome no cartão"
                  value={cardholderName}
                  onChange={(e) => setCardholderName(e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder="CPF do titular"
                  value={cardCpf}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 11)
                    const parts = [
                      v.slice(0, 3),
                      v.slice(3, 6),
                      v.slice(6, 9),
                      v.slice(9, 11),
                    ].filter(Boolean)
                    if (parts.length > 3) {
                      setCardCpf(`${parts[0]}.${parts[1]}.${parts[2]}-${parts[3]}`)
                    } else if (parts.length > 2) {
                      setCardCpf(`${parts[0]}.${parts[1]}.${parts[2]}`)
                    } else if (parts.length > 1) {
                      setCardCpf(`${parts[0]}.${parts[1]}`)
                    } else {
                      setCardCpf(parts[0] ?? '')
                    }
                  }}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
                  style={inputStyle}
                />
                <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                  Use os dados de teste do Mercado Pago (ex: Mastercard 5031 4332 1540 6351, nome APRO, CPF 12345678909)
                </p>
              </div>
            )}
          </div>
        )}

        {/* Cupom */}
        {!orderData && (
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
                style={{
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-muted)',
                }}
              >
                Aplicar
              </button>
              <button
                onClick={() => { setCupomCodigo(''); setDescontoAplicado(null); setCupomAplicadoMsg(null) }}
                className="px-4 py-2.5 rounded-xl text-sm border transition"
                style={{
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-muted)',
                }}
              >
                Limpar
              </button>
            </div>
            {cupomAplicadoMsg && <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{cupomAplicadoMsg}</p>}
          </div>
        )}

        {/* Erro */}
        {error && (
          <div className="rounded-xl p-3 text-sm" style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#EF4444' }}>
            {error}
          </div>
        )}

        {/* Resultado PIX */}
        {orderData && metodo === 'pix' && pagamentoPendente && (
          <div className="space-y-4">
            <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}>
              <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
                Escaneie o QR Code para pagar
              </p>
              {orderData.qrCodeBase64 ? (
                <img
                  src={`data:image/png;base64,${orderData.qrCodeBase64}`}
                  alt="QR Code PIX"
                  className="mx-auto rounded-xl"
                  style={{ maxWidth: 220 }}
                />
              ) : orderData.ticketUrl ? (
                <a
                  href={orderData.ticketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-sm underline"
                  style={{ color: 'var(--wiz-rose)' }}
                >
                  Clique aqui para visualizar o QR Code no Mercado Pago
                </a>
              ) : null}

              <div className="space-y-2">
                <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Ou copie o código PIX:</p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={orderData.qrCode ?? ''}
                    className="flex-1 rounded-xl px-3 py-2 text-xs border outline-none truncate"
                    style={inputStyle}
                  />
                  <button
                    onClick={copiarPix}
                    className="px-3 py-2 rounded-xl text-xs border transition"
                    style={{ borderColor: 'var(--wiz-rose)', color: 'var(--wiz-rose)' }}
                  >
                    Copiar
                  </button>
                </div>
              </div>

              <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
                Após o pagamento, seu presente será liberado automaticamente em até 2 minutos.
              </p>
            </div>
          </div>
        )}

        {orderData && pagamentoAprovado && (
          <div className="rounded-xl p-4 text-center text-sm" style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: '#16A34A' }}>
            Pagamento confirmado! Seu presente foi liberado.
          </div>
        )}

        {/* Botão de pagamento */}
        {!orderData && (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={iniciarPagamento}
            disabled={loading || !presenteId || (metodo === 'cartao' && !cartaoValido)}
            className="w-full rounded-xl py-3.5 font-semibold text-sm transition disabled:opacity-50"
            style={{
              backgroundColor: 'var(--wiz-rose)',
              color: '#FFFFFF',
              boxShadow: '0 4px 16px rgba(201,122,142,0.35)',
            }}
          >
            {loading ? 'Preparando pagamento...' : `Pagar R$ ${total.toFixed(2)}`}
          </motion.button>
        )}

        {!orderData && (
          <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
            Pagamento processado com segurança pelo Mercado Pago.
          </p>
        )}
      </div>
    </WizardShell>
  )
}
