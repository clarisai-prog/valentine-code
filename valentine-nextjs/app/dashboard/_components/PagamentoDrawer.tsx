'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, Check, Timer, CreditCard, Tag, History, FileText, Loader2 } from 'lucide-react'
import TildaIcon from '@/components/ui/TildaIcon'
import { PLANO_PRECOS, PLANO_NOMES, PLANO_INCLUI_ADDONS, ADDON_PRECOS } from '@/lib/presente/presenteConfig'
import { usePlanos } from '@/hooks/usePlanos'
import { apiFetch } from '@/lib/apiClient'
import DashboardPagamentoHistorico from './DashboardPagamentoHistorico'
import DashboardSolicitacaoModal from './DashboardSolicitacaoModal'
import CardPaymentBrick, { type CardFormData } from './CardPaymentBrick'
import CheckoutTrustFooter from '@/components/checkout/CheckoutTrustFooter'

interface Props {
  presenteId: string
  planoTipo: 1 | 2 | 3 | null
  nomeDestinatario: string
  onClose: () => void
  onPaid?: () => void
  initialAprovado?: boolean
  addonJornada?: boolean
  addonCeuEstelar?: boolean
  addonMomentoFinal?: boolean
}

interface CupomValidado {
  valido: boolean
  cupom?: { codigo: string; tipo: string; valor: number; descricao: string | null }
  valorOriginal?: number
  valorDesconto?: number
  valorFinal?: number
  mensagem?: string
}

interface OrderData {
  orderId: string
  status: string
  qrCode: string | null
  qrCodeBase64: string | null
  ticketUrl: string | null
  total: number
}

const MP_PUBLIC_KEY = process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY ?? ''

export default function PagamentoDrawer({ presenteId, planoTipo, nomeDestinatario, onClose, onPaid, initialAprovado, addonJornada, addonCeuEstelar, addonMomentoFinal }: Props) {
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix')
  // Plano selecionado (trocável antes de pagar). O checkout usa o plano_tipo do banco
  // como fonte de verdade → ao trocar, persistimos via PATCH antes de cobrar.
  const [plano, setPlano] = useState<1 | 2 | 3>((planoTipo ?? 2) as 1 | 2 | 3)
  const [trocandoPlano, setTrocandoPlano] = useState(false)
  // Upgrade pós-pago: quando setado, o formulário de pagamento cobra só o delta.
  const [upgradeDestino, setUpgradeDestino] = useState<1 | 2 | 3 | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [cupom, setCupom] = useState<CupomValidado | null>(null)
  const [validandoCupom, setValidandoCupom] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderData, setOrderData] = useState<OrderData | null>(null)
  const [aprovado, setAprovado] = useState(initialAprovado ?? false)
  const [copiado, setCopiado] = useState(false)

  const orderDataRef = useRef<OrderData | null>(null)
  const [tab, setTab] = useState<'pagar' | 'historico' | 'solicitacoes'>('pagar')
  const [solicitacaoModal, setSolicitacaoModal] = useState<{ open: boolean; tipo: 'cancelamento' | 'reembolso' } | null>(null)

  // Catálogo data-driven (editável no admin) com fallback p/ as constantes.
  const { data: planosData } = usePlanos()
  const precoPlano = (t: 1 | 2 | 3) => planosData?.planos.find((p) => p.tipo === t)?.preco ?? PLANO_PRECOS[t] ?? 0
  const nomePlano = (t: 1 | 2 | 3) => planosData?.planos.find((p) => p.tipo === t)?.nome ?? PLANO_NOMES[t] ?? `Plano ${t}`
  type AddonKey = 'jornada' | 'ceu_estelar' | 'momento_final'
  const modoRecurso = (t: 1 | 2 | 3, key: AddonKey) =>
    planosData?.matriz[t]?.[key] ?? ((PLANO_INCLUI_ADDONS[t] ?? []).includes(key) ? 'incluido' : 'upsell')
  const precoUpsell = (key: AddonKey) => planosData?.precos[key] ?? ADDON_PRECOS[key]

  const addonExtras =
    ((addonJornada && modoRecurso(plano, 'jornada') === 'upsell') ? precoUpsell('jornada') : 0) +
    ((addonCeuEstelar && modoRecurso(plano, 'ceu_estelar') === 'upsell') ? precoUpsell('ceu_estelar') : 0) +
    ((addonMomentoFinal && modoRecurso(plano, 'momento_final') === 'upsell') ? precoUpsell('momento_final') : 0)
  const valorOriginal = precoPlano(plano) + addonExtras
  const valorFinal = cupom?.valorFinal ?? valorOriginal
  const desconto = cupom?.valorDesconto ?? 0

  // Upgrade: cobra o delta entre o plano atual (pago) e o destino. Bloqueia downgrade.
  const planoAtual = (planoTipo ?? 2) as 1 | 2 | 3
  const upgradeDelta = upgradeDestino
    ? Math.max(0, precoPlano(upgradeDestino) - precoPlano(planoAtual))
    : 0
  const amountToPay = upgradeDestino ? upgradeDelta : valorFinal

  // Troca de plano antes de pagar — persiste no banco (fonte de verdade do checkout).
  async function trocarPlano(novo: 1 | 2 | 3) {
    if (novo === plano || trocandoPlano) return
    const anterior = plano
    setPlano(novo)
    setTrocandoPlano(true)
    setError(null)
    try {
      await apiFetch(`/api/presentes/${presenteId}/plano`, { method: 'PATCH', body: { plano_tipo: novo } })
      setCupom(null) // recalcular cupom no novo valor
    } catch (err) {
      setPlano(anterior)
      setError(err instanceof Error ? err.message : 'Não foi possível trocar o plano.')
    } finally {
      setTrocandoPlano(false)
    }
  }

  const handleValidarCupom = async () => {
    if (!cupomCodigo.trim()) return
    setValidandoCupom(true)
    setError(null)
    try {
      const res = await fetch('/api/cupom/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo: cupomCodigo.trim(),
          valorOriginal,
          planoTipo: plano,
        }),
      })
      const json = await res.json()
      setCupom(json)
      if (!json.valido) {
        setError(json.mensagem ?? 'Cupom inválido')
      }
    } catch {
      setError('Erro ao validar cupom')
    } finally {
      setValidandoCupom(false)
    }
  }

  const handlePay = async () => {
    if (!customerName.trim()) {
      setError('Digite o nome completo')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(customerEmail.trim())) {
      setError('Digite um e-mail válido')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const body: Record<string, unknown> = {
        presenteId,
        planoTipo: plano,
        ...(upgradeDestino ? { upgrade: true, planoDestino: upgradeDestino } : {}),
        metodo: 'pix',
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        addJornada: addonJornada ?? false,
        addCeuEstelar: addonCeuEstelar ?? false,
        addMomentoFinal: addonMomentoFinal ?? false,
      }
      if (cupom?.valido && cupom.cupom) {
        body.cupomCodigo = cupom.cupom.codigo
      }
      const res = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao iniciar pagamento')

      setOrderData({
        orderId: json.orderId,
        status: json.status,
        qrCode: json.qrCode ?? null,
        qrCodeBase64: json.qrCodeBase64 ?? null,
        ticketUrl: json.ticketUrl ?? null,
        total: json.total ?? amountToPay,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }

  const handleCardPay = useCallback(async (cardData: CardFormData) => {
    setLoading(true)
    setError(null)
    try {
      const body: Record<string, unknown> = {
        presenteId,
        planoTipo: plano,
        ...(upgradeDestino ? { upgrade: true, planoDestino: upgradeDestino } : {}),
        metodo: 'cartao',
        customerEmail: cardData.payer.email,
        cardToken: cardData.token,
        cardBrand: cardData.payment_method_id,
        cardType: 'credit_card',
        installments: cardData.installments,
        payerEmail: cardData.payer.email,
        payerIdentification: cardData.payer.identification,
        addJornada: addonJornada ?? false,
        addCeuEstelar: addonCeuEstelar ?? false,
        addMomentoFinal: addonMomentoFinal ?? false,
      }
      if (cupom?.valido && cupom.cupom) {
        body.cupomCodigo = cupom.cupom.codigo
      }
      const res = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao processar pagamento')

      // Redirecionar para 3DS se necessário
      if (json.challengeUrl) {
        window.location.href = json.challengeUrl
        return
      }

      if (['approved', 'processed', 'accredited'].includes(json.status)) {
        setUpgradeDestino(null)
        setAprovado(true)
        onPaid?.()
        return
      }

      setOrderData({
        orderId: json.orderId,
        status: json.status,
        qrCode: null,
        qrCodeBase64: null,
        ticketUrl: null,
        total: json.total ?? amountToPay,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }, [presenteId, plano, upgradeDestino, amountToPay, addonJornada, addonCeuEstelar, addonMomentoFinal, cupom, onPaid])

  const handleCardError = useCallback((err: { message: string }) => {
    setError(err.message)
  }, [])

  // Mantém ref sincronizada com state (polling não cria stale closure)
  useEffect(() => { orderDataRef.current = orderData }, [orderData])

  // Polling de status — deps em orderId (estável) para evitar double-interval
  useEffect(() => {
    if (!orderData) return
    const terminal = ['approved', 'processed', 'accredited', 'rejected', 'cancelled', 'refunded', 'charged_back', 'expired', 'failed']
    if (terminal.includes(orderData.status)) return

    let tentativas = 0
    const EXPIRA_EM = metodo === 'pix' ? 360 : 120 // PIX: 30min | Cartão: 10min
    const timer = setInterval(async () => {
      tentativas++
      const current = orderDataRef.current
      if (!current) { clearInterval(timer); return }
      if (tentativas > EXPIRA_EM) {
        clearInterval(timer)
        if (metodo === 'pix') {
          setError('PIX expirado. Gere um novo código.')
          setOrderData(null)
        }
        return
      }
      try {
        const res = await fetch(`/api/mercadopago/order/${current.orderId}`)
        if (!res.ok) return
        const json = await res.json()
        const newStatus = json.paymentStatus ?? json.status
        if (newStatus && newStatus !== current.status) {
          setOrderData((prev) => prev ? { ...prev, status: newStatus } : null)
          if (['approved', 'processed', 'accredited'].includes(newStatus)) {
            clearInterval(timer)
            setUpgradeDestino(null)
            setAprovado(true)
            onPaid?.()
          } else if (['rejected', 'cancelled', 'failed'].includes(newStatus)) {
            clearInterval(timer)
            setError('Pagamento não aprovado. Tente novamente.')
            setOrderData(null)
          }
        }
      } catch { /* ignora erros de rede no polling */ }
    }, 5000)
    return () => clearInterval(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderData?.orderId, onPaid, metodo])

  function copiarPix() {
    if (!orderData?.qrCode) return
    navigator.clipboard.writeText(orderData.qrCode).catch(() => {/* fallback silencioso */})
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const tituloHeader = aprovado
    ? 'Presente ativo!'
    : orderData
      ? metodo === 'pix' ? 'Pagamento PIX' : 'Cartão em análise'
      : 'Ativar presente'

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
        <div className="sticky top-0 z-10 px-5 pt-5 pb-3 border-b" style={{ backgroundColor: 'var(--wiz-card)', borderColor: 'var(--wiz-border)' }}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-display font-bold" style={{ color: 'var(--wiz-text)' }}>
                {tituloHeader}
              </h3>
              {!aprovado && (
                <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                  Para {nomeDestinatario}
                </p>
              )}
            </div>
            <button onClick={onClose} className="text-xl" style={{ color: 'var(--wiz-muted)' }}>×</button>
          </div>

          {/* Tabs */}
          {!aprovado && (
            <div className="flex gap-1">
              {([
                { key: 'pagar' as const, label: 'Pagar', icon: CreditCard },
                { key: 'historico' as const, label: 'Histórico', icon: History },
                { key: 'solicitacoes' as const, label: 'Solicitações', icon: FileText },
              ]).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-colors ${
                    tab === key
                      ? 'bg-white/10 text-white'
                      : 'text-white/40 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <Icon size={12} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-5">
          <AnimatePresence mode="wait">
            {/* ── Estado: Sucesso ── */}
            {aprovado && !upgradeDestino && (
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
                {planoAtual < 3 && (
                  <div className="w-full rounded-xl p-3 text-left" style={{ border: '1px solid var(--wiz-border)' }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: 'var(--wiz-muted)' }}>Fazer upgrade de plano</p>
                    <div className="flex flex-col gap-2">
                      {([2, 3] as const).filter((p) => p > planoAtual).map((p) => (
                        <button
                          key={p}
                          onClick={() => { setUpgradeDestino(p); setOrderData(null); setError(null) }}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition hover:opacity-90"
                          style={{ border: '1.5px solid var(--wiz-rose)', color: 'var(--wiz-rose-dark)' }}
                        >
                          <span>Subir para {nomePlano(p)}</span>
                          <span className="font-semibold">+ R$ {(precoPlano(p) - precoPlano(planoAtual)).toFixed(2)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  onClick={onClose}
                  className="w-full py-3 rounded-xl font-semibold text-sm text-white"
                  style={{ backgroundColor: 'var(--wiz-rose)' }}
                >
                  Fechar
                </button>
              </motion.div>
            )}

            {/* ── Tabs: pagar / historico / solicitacoes (também o form de upgrade) ── */}
            {(!aprovado || upgradeDestino) && (
              <motion.div
                key={tab}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
              >
                {tab === 'pagar' && (
                  <div className="flex flex-col gap-4">
                    {/* ── Resultado: PIX gerado ── */}
                    {orderData && (orderData.qrCodeBase64 || orderData.qrCode || orderData.ticketUrl) && (
                      <div className="flex flex-col items-center gap-4">
                        {orderData.qrCodeBase64 ? (
                          <div className="bg-white rounded-2xl p-3">
                            {/* eslint-disable-next-line @next/next/no-img-element -- QR PIX em base64 (data URI); next/image não se aplica */}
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

                    {/* ── Resultado: Cartão em processamento ── */}
                    {orderData && !orderData.qrCodeBase64 && !orderData.qrCode && !orderData.ticketUrl && (
                      <div className="flex flex-col items-center gap-4 py-6">
                        <Loader2 size={32} className="animate-spin" style={{ color: 'var(--wiz-rose)' }} />
                        <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
                          Processando pagamento...
                        </p>
                        <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
                          Aguarde enquanto confirmamos com a operadora.
                        </p>
                      </div>
                    )}

                    {/* ── Formulário ── */}
                    {!orderData && (
                      <div className="flex flex-col gap-4">
                        {/* Banner */}
                        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'var(--wiz-rose-light)', border: '1px solid var(--wiz-rose)' }}>
                          <TildaIcon name="present" size={24} className="text-rose-400 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>
                              {upgradeDestino ? `Upgrade → ${nomePlano(upgradeDestino)}` : 'Ativar presente'}
                            </p>
                            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                              {upgradeDestino
                                ? `Você paga só a diferença: R$ ${upgradeDelta.toFixed(2)}`
                                : metodo === 'pix'
                                  ? 'Escaneie o QR code PIX para liberar a surpresa'
                                  : 'Pague com cartão de crédito em até 12x'}
                            </p>
                          </div>
                          {upgradeDestino && (
                            <button onClick={() => { setUpgradeDestino(null); setOrderData(null) }} className="text-xs underline self-start" style={{ color: 'var(--wiz-muted)' }}>voltar</button>
                          )}
                        </div>

                        {/* Trocar plano (antes de pagar) */}
                        {!aprovado && (
                          <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}>
                            <p className="text-xs font-semibold mb-2" style={{ color: 'var(--wiz-muted)' }}>Plano</p>
                            <div className="grid grid-cols-3 gap-2">
                              {([1, 2, 3] as const).map((p) => {
                                const sel = plano === p
                                return (
                                  <button
                                    key={p}
                                    onClick={() => trocarPlano(p)}
                                    disabled={trocandoPlano}
                                    className="rounded-lg px-2 py-2 text-center transition disabled:opacity-50"
                                    style={{
                                      border: `1.5px solid ${sel ? 'var(--wiz-rose)' : 'var(--wiz-border)'}`,
                                      backgroundColor: sel ? 'var(--wiz-rose-light)' : 'transparent',
                                    }}
                                  >
                                    <span className="block text-[11px] font-semibold" style={{ color: sel ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>
                                      {nomePlano(p)}
                                    </span>
                                    <span className="block text-[11px]" style={{ color: 'var(--wiz-muted)' }}>R$ {precoPlano(p)}</span>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {/* Resumo de valores */}
                        <div className="rounded-xl p-3 space-y-1.5" style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}>
                          <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-muted)' }}>
                            <span>{upgradeDestino ? 'Diferença do upgrade' : 'Subtotal'}</span>
                            <span>R$ {(upgradeDestino ? upgradeDelta : valorOriginal).toFixed(2)}</span>
                          </div>
                          {desconto > 0 && (
                            <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-rose)' }}>
                              <span>Desconto ({cupom?.cupom?.tipo === 'percentual' ? `${cupom.cupom.valor}%` : 'R$ ' + cupom?.cupom?.valor})</span>
                              <span>- R$ {desconto.toFixed(2)}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-base font-bold pt-1 border-t" style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)' }}>
                            <span>Total</span>
                            <span>R$ {amountToPay.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Cupom — escondido no upgrade: lá a cobrança é só o delta e o
                            servidor ignora cupom; exibir o campo só confundiria. */}
                        {!upgradeDestino && (<>
                        <div className="flex gap-2">
                          <div className="flex-1 relative">
                            <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--wiz-muted)' }} />
                            <input
                              type="text"
                              placeholder="Cupom de desconto"
                              value={cupomCodigo}
                              onChange={(e) => { setCupomCodigo(e.target.value); setError(null); setCupom(null) }}
                              className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm border outline-none transition-all"
                              style={{
                                backgroundColor: 'var(--wiz-input-bg)',
                                borderColor: cupom?.valido ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                                color: 'var(--wiz-text)',
                              }}
                              onFocus={(e) => { if (!cupom?.valido) e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                              onBlur={(e) => { if (!cupom?.valido) e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                              onKeyDown={(e) => { if (e.key === 'Enter') handleValidarCupom() }}
                            />
                          </div>
                          <button
                            onClick={handleValidarCupom}
                            disabled={validandoCupom || !cupomCodigo.trim()}
                            className="px-3 py-2.5 rounded-xl text-sm font-medium border transition disabled:opacity-50"
                            style={{
                              borderColor: 'var(--wiz-border)',
                              color: 'var(--wiz-muted)',
                              backgroundColor: 'var(--wiz-input-bg)',
                            }}
                          >
                            {validandoCupom ? '...' : 'Aplicar'}
                          </button>
                        </div>
                        {cupom?.valido && cupom.cupom && (
                          <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>
                            Cupom <strong>{cupom.cupom.codigo}</strong> aplicado{cupom.cupom.descricao ? ` — ${cupom.cupom.descricao}` : ''}
                          </p>
                        )}
                        </>)}

                        {/* Toggle PIX / Cartão */}
                        <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'var(--wiz-border)' }}>
                          {(['pix', 'cartao'] as const).map((m) => (
                            <button
                              key={m}
                              onClick={() => { setMetodo(m); setError(null) }}
                              className="flex-1 py-2.5 text-sm font-medium transition-colors"
                              style={{
                                backgroundColor: metodo === m ? 'var(--wiz-rose)' : 'var(--wiz-input-bg)',
                                color: metodo === m ? '#fff' : 'var(--wiz-muted)',
                              }}
                            >
                              {m === 'pix' ? 'PIX' : 'Cartão de crédito'}
                            </button>
                          ))}
                        </div>

                        {/* ── Campos PIX ── */}
                        {metodo === 'pix' && (
                          <>
                            <label className="flex flex-col gap-1">
                              <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Nome completo</span>
                              <input
                                type="text"
                                placeholder="Como consta no CPF"
                                value={customerName}
                                onChange={(e) => { setCustomerName(e.target.value); setError(null) }}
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

                            <label className="flex flex-col gap-1">
                              <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>E-mail</span>
                              <input
                                type="email"
                                placeholder="seu@email.com"
                                value={customerEmail}
                                onChange={(e) => { setCustomerEmail(e.target.value); setError(null) }}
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
                                  Gerar PIX — R$ {amountToPay.toFixed(2)}
                                </>
                              )}
                            </button>
                          </>
                        )}

                        {/* ── Card Payment Brick ── */}
                        {metodo === 'cartao' && (
                          <>
                            {error && (
                              <div className="rounded-xl px-4 py-2" style={{ backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}>
                                <p className="text-sm text-red-700">{error}</p>
                              </div>
                            )}
                            {MP_PUBLIC_KEY ? (
                              <CardPaymentBrick
                                key={`brick-${amountToPay}`}
                                publicKey={MP_PUBLIC_KEY}
                                amount={amountToPay}
                                payerEmail={customerEmail || undefined}
                                onSubmit={handleCardPay}
                                onError={handleCardError}
                              />
                            ) : (
                              <p className="text-xs text-center py-4" style={{ color: 'var(--wiz-muted)' }}>
                                Pagamento com cartão não disponível no momento.
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {tab === 'historico' && (
                  <DashboardPagamentoHistorico presenteId={presenteId} />
                )}

                {tab === 'solicitacoes' && (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-xl p-4 space-y-3" style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}>
                      <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>Precisa de ajuda?</p>
                      <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                        Se houve algum problema com o pagamento, você pode solicitar cancelamento (se ainda não foi confirmado) ou reembolso (se já foi pago).
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSolicitacaoModal({ open: true, tipo: 'cancelamento' })}
                          disabled={!!orderData}
                          className="flex-1 py-2 rounded-lg text-xs font-medium border transition disabled:opacity-40"
                          style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)', backgroundColor: 'var(--wiz-card)' }}
                        >
                          Solicitar cancelamento
                        </button>
                        <button
                          onClick={() => setSolicitacaoModal({ open: true, tipo: 'reembolso' })}
                          className="flex-1 py-2 rounded-lg text-xs font-medium transition"
                          style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}
                        >
                          Solicitar reembolso
                        </button>
                      </div>
                    </div>

                    <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                      A equipe analisará em até 48h. Você será notificado por e-mail.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <CheckoutTrustFooter variant="minimal" />
      </motion.div>

      {/* Modal de solicitação */}
      {solicitacaoModal && (
        <DashboardSolicitacaoModal
          open={solicitacaoModal.open}
          pagamentoId={orderData?.orderId ?? presenteId}
          tipo={solicitacaoModal.tipo}
          onClose={() => setSolicitacaoModal(null)}
          onSubmitted={() => {
            setSolicitacaoModal(null)
            setTab('solicitacoes')
          }}
        />
      )}
    </div>
  )
}
