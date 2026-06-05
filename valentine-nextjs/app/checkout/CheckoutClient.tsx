'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { Copy, Check, Timer } from 'lucide-react'
import { initMercadoPago } from '@mercadopago/sdk-react'
import type { MpBrickApi } from './_components/MpBrickContainer'
import CheckoutTrustFooter from '@/components/checkout/CheckoutTrustFooter'
import { getRejectionMessage } from '@/lib/pagamento/mpRejectionMessages'
import CheckoutStatusScreen from './_components/CheckoutStatusScreen'

const MpBrickContainer = dynamic(() => import('./_components/MpBrickContainer'), {
  ssr: false,
})
import { PLANO_PRECOS, PLANO_NOMES, ADDON_PRECOS, PLANO_INCLUI_ADDONS, PLANO_LIMITE_FOTOS, PLANO_VALIDADE } from '@/lib/presente/presenteConfig'
import { usePlanos } from '@/hooks/usePlanos'

let mpInitialized = false

// Seletor de plano no checkout (Fase 3 — o plano saiu do wizard). Tabela enxuta;
// a comparação completa de features vive na landing/pricing.
// Prefixo descritivo por plano; o restante (fotos · validade) é montado em runtime
// a partir do loader (usePlanos), com fallback p/ as constantes.
const PLANOS_CHECKOUT: { tipo: 1 | 2 | 3; destaque?: string; prefixo: string }[] = [
  { tipo: 1, prefixo: '' },
  { tipo: 2, destaque: 'Mais escolhido', prefixo: 'Universo temático · ' },
  { tipo: 3, prefixo: 'Tudo + Proposta e Mapa das Estrelas · ' },
]

export interface CheckoutPresente {
  id: string
  plano_tipo: 1 | 2 | 3
  addon_jogo: boolean          // DB column (Jornada Jogável)
  addon_ceu_estelar: boolean
  addon_momento_final: boolean
  status_ativo: boolean
  nome_destinatario: string
}

interface OrderData {
  orderId: string
  paymentId: string | null
  status: string
  total: number
  qrCode: string | null
  qrCodeBase64: string | null
  ticketUrl: string | null
}

export default function CheckoutClient({ presente }: { presente: CheckoutPresente }) {
  const router = useRouter()
  const brickApiRef = useRef<MpBrickApi | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Plano agora é escolhido AQUI (saiu do wizard). Semente = o que está no DB
  // (default 2 se nulo, coagido na page). O server recalcula o total a partir do
  // DB ao cobrar, então gravamos a escolha antes de iniciar o pagamento.
  const [planoTipo, setPlanoTipo] = useState<1 | 2 | 3>(presente.plano_tipo)
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix')
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [descontoAplicado, setDescontoAplicado] = useState<number | null>(null)
  const [cupomAplicadoMsg, setCupomAplicadoMsg] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [orderData, setOrderData] = useState<OrderData | null>(null)
  const [challengeUrl, setChallengeUrl] = useState<string | null>(null)
  const [threeDsInfo, setThreeDsInfo] = useState<{
    externalResourceURL: string
    creq: string
  } | null>(null)
  const [copiado, setCopiado] = useState(false)
  const [deviceSessionId, setDeviceSessionId] = useState<string | null>(null)
  const orderDataRef = useRef<OrderData | null>(null)
  // gerar-destino dispara no máximo uma vez por sessão de checkout (idempotente
  // no server, mas evita chamadas repetidas a cada tentativa de pagamento).
  const destinoFiredRef = useRef(false)

  useEffect(() => {
    if (!mpInitialized && process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY) {
      initMercadoPago(process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY, { locale: 'pt-BR' })
      mpInitialized = true
    }
  }, [])

  // Script de segurança do Mercado Pago (Device ID)
  useEffect(() => {
    const existing = document.getElementById('mp-security-script')
    if (existing) return

    const script = document.createElement('script')
    script.id = 'mp-security-script'
    script.src = 'https://www.mercadopago.com/v2/security.js'
    script.setAttribute('view', 'checkout')
    script.async = true
    document.body.appendChild(script)

    const interval = setInterval(() => {
      const id = (window as unknown as Record<string, string>).MP_DEVICE_SESSION_ID
      if (id) {
        setDeviceSessionId(id)
        clearInterval(interval)
      }
    }, 500)

    return () => {
      clearInterval(interval)
    }
  }, [])

  // Mantém ref sincronizada com state (para o polling não criar closure stale)
  useEffect(() => { orderDataRef.current = orderData }, [orderData])

  // Evita exibir nomes de placeholder gerados internamente
  const destinatarioDisplay =
    presente.nome_destinatario && !presente.nome_destinatario.startsWith('_')
      ? presente.nome_destinatario
      : 'você'

  // Catálogo data-driven (editável no admin) com fallback p/ as constantes.
  const { data: planosData } = usePlanos()
  const precoPlano = (t: 1 | 2 | 3) => planosData?.planos.find((p) => p.tipo === t)?.preco ?? PLANO_PRECOS[t] ?? PLANO_PRECOS[2]
  const nomePlano = (t: 1 | 2 | 3) => planosData?.planos.find((p) => p.tipo === t)?.nome ?? PLANO_NOMES[t] ?? `Plano ${t}`
  const limiteFotosPlano = (t: 1 | 2 | 3) => planosData?.planos.find((p) => p.tipo === t)?.limiteFotos ?? PLANO_LIMITE_FOTOS[t]
  const validadeLabel = (t: 1 | 2 | 3) => {
    const m = planosData?.planos.find((p) => p.tipo === t)?.validadeMeses
    if (m == null) return PLANO_VALIDADE[t]
    return m % 12 === 0 ? (m / 12 === 1 ? '1 ano' : `${m / 12} anos`) : `${m} meses`
  }
  type AddonKey = 'jornada' | 'ceu_estelar' | 'momento_final'
  const modoRecurso = (t: 1 | 2 | 3, key: AddonKey) =>
    planosData?.matriz[t]?.[key] ?? ((PLANO_INCLUI_ADDONS[t] ?? []).includes(key) ? 'incluido' : 'upsell')
  const precoUpsell = (key: AddonKey) => planosData?.precos[key] ?? ADDON_PRECOS[key]

  // Preço (preview no cliente; o server recalcula a partir do DB ao cobrar)
  const base = precoPlano(planoTipo)
  const extras: { label: string; valor: number }[] = []
  if (presente.addon_jogo && modoRecurso(planoTipo, 'jornada') === 'upsell')
    extras.push({ label: 'Jornada Jogável', valor: precoUpsell('jornada') })
  if (presente.addon_ceu_estelar && modoRecurso(planoTipo, 'ceu_estelar') === 'upsell')
    extras.push({ label: 'Céu Estelar', valor: precoUpsell('ceu_estelar') })
  if (presente.addon_momento_final && modoRecurso(planoTipo, 'momento_final') === 'upsell')
    extras.push({ label: 'Momento Final', valor: precoUpsell('momento_final') })

  const totalExtras = extras.reduce((s, e) => s + e.valor, 0)
  const subtotal = base + totalExtras
  const total = subtotal - (descontoAplicado ?? 0)

  // Sincroniza callbacks do Brick de cartão
  // Nota: brickApiRef.current não pertence ao deps array (refs não são reativas)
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
      api.setVisible(false) // fecha o overlay em qualquer erro real
      setError(err.message ?? 'Erro no formulário de cartão')
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerEmail, metodo, cupomCodigo, descontoAplicado, planoTipo])

  // 3DS listener
  useEffect(() => {
    if (!challengeUrl) return
    const handler = (e: MessageEvent) => {
      if (e.data?.status === 'COMPLETE') setChallengeUrl(null)
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [challengeUrl])

  // Polling de status — usa orderDataRef para evitar closure stale e double-interval
  const startPolling = useCallback((paymentId: string) => {
    let tentativas = 0
    const EXPIRA_EM = metodo === 'pix' ? 360 : 120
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
        const res = await fetch(`/api/mercadopago/payment/${paymentId}`)
        if (!res.ok) return
        const json = await res.json()
        const newStatus = json.paymentStatus ?? json.status
        if (newStatus && newStatus !== current.status) {
          setOrderData((prev) => prev ? { ...prev, status: newStatus } : null)
          if (['approved', 'processed', 'accredited'].includes(newStatus)) {
            clearInterval(timer)
            router.push('/dashboard')
          } else if (['rejected', 'cancelled', 'refunded', 'charged_back', 'expired', 'failed'].includes(newStatus)) {
            clearInterval(timer)
            const msg = getRejectionMessage(json.statusDetail)
            setError(msg)
            setOrderData(null)
          }
        }
      } catch {
        // ignora erros de rede no polling
      }
    }, 5000)
    return timer
  }, [metodo, router])

  useEffect(() => {
    if (!orderData) return
    const terminal = ['approved', 'processed', 'accredited', 'rejected', 'cancelled', 'refunded', 'charged_back', 'expired', 'failed']
    if (terminal.includes(orderData.status)) return
    const timer = startPolling(orderData.paymentId ?? orderData.orderId)
    return () => clearInterval(timer)
  // deps: paymentId identifica unicamente um pagamento; status mudanças são lidas via ref
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderData?.paymentId ?? orderData?.orderId, startPolling])

  // Troca de plano: muda o preço base → o cupom aplicado pode não valer mais,
  // então zeramos o desconto. A gravação no DB acontece ao iniciar o pagamento
  // (patchPlano), que é quando o valor cobrado é definido server-side.
  function selectPlano(tipo: 1 | 2 | 3) {
    if (tipo === planoTipo) return
    setPlanoTipo(tipo)
    setDescontoAplicado(null)
    setCupomAplicadoMsg(null)
  }

  // Grava o plano escolhido no DB. O server (/api/mercadopago/checkout) recalcula
  // o total a partir do DB e IGNORA o body por segurança (B2) — então o DB precisa
  // refletir a escolha ANTES de cobrar.
  async function patchPlano(tipo: 1 | 2 | 3): Promise<boolean> {
    try {
      const res = await fetch(`/api/presentes/${presente.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plano_tipo: tipo }),
      })
      return res.ok
    } catch {
      return false
    }
  }

  // Dispara a leitura de destino (Modo Destino). Migrada do fim do wizard: antes
  // rodava com o plano default 2 mesmo p/ quem fosse escolher o plano 1. Aqui só
  // dispara depois da escolha (gate por recurso 'conexao' + idempotência no server).
  function fireDestinoOnce() {
    if (destinoFiredRef.current) return
    destinoFiredRef.current = true
    fetch('/api/gerar-destino', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ presenteId: presente.id }),
    }).catch((err) => console.warn('[checkout] gerar-destino falhou:', err))
  }

  async function aplicarCupom() {
    setCupomAplicadoMsg(null)
    setDescontoAplicado(null)
    if (!cupomCodigo.trim()) return
    try {
      const res = await fetch('/api/cupom/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: cupomCodigo.trim(), planoTipo, valorOriginal: subtotal }),
      })
      const json = await res.json()
      if (!res.ok || !json.valido) {
        setCupomAplicadoMsg(json.mensagem ?? 'Cupom inválido')
        return
      }
      setDescontoAplicado(json.valorDesconto ?? 0)
      setCupomAplicadoMsg(`Cupom aplicado: -R$ ${(json.valorDesconto ?? 0).toFixed(2)}`)
    } catch {
      setCupomAplicadoMsg('Erro ao validar cupom')
    }
  }

  async function iniciarPagamento(cardData?: {
    token?: string
    brand?: string
    type?: string
    installments?: number
    payerEmail?: string
    payerIdentificationType?: string
    payerIdentificationNumber?: string
    bin?: string
    lastFourDigits?: string
    cardholderName?: string
  }) {
    if (!customerEmail.trim()) {
      setError('E-mail é obrigatório')
      return
    }
    setLoading(true)
    setError(null)
    setOrderData(null)
    setChallengeUrl(null)
    try {
      // Grava o plano escolhido ANTES de cobrar — o server recalcula o total a
      // partir do DB (fonte de verdade). Sem isto, cobraria o plano antigo.
      const planoOk = await patchPlano(planoTipo)
      if (!planoOk) {
        setError('Não consegui salvar o plano escolhido. Tente novamente.')
        return // o finally zera o loading
      }
      // Plano confirmado → dispara a leitura de destino. O GATE é no servidor
      // (recurso 'conexao' ativo no plano) — inclui o caso de conexão como upsell.
      fireDestinoOnce()

      const res = await fetch('/api/mercadopago/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presenteId: presente.id,
          planoTipo,
          addJornada: presente.addon_jogo,
          addCeuEstelar: presente.addon_ceu_estelar,
          addMomentoFinal: presente.addon_momento_final,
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
          ...(cardData?.bin ? { cardBin: cardData.bin } : {}),
          ...(cardData?.lastFourDigits ? { cardLastFour: cardData.lastFourDigits } : {}),
          ...(cardData?.cardholderName ? { cardholderName: cardData.cardholderName } : {}),
          ...(deviceSessionId ? { deviceSessionId } : {}),
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao criar checkout')

      setOrderData({
        orderId: json.orderId,
        paymentId: json.paymentId ?? null,
        status: json.status,
        total: json.total ?? total,
        qrCode: json.qrCode ?? null,
        qrCodeBase64: json.qrCodeBase64 ?? null,
        ticketUrl: json.ticketUrl ?? null,
      })

      if (metodo === 'cartao') {
        brickApiRef.current?.setVisible(false)
      }

      if (json.threeDsInfo?.externalResourceURL && json.threeDsInfo?.creq) {
        setThreeDsInfo({
          externalResourceURL: json.threeDsInfo.externalResourceURL,
          creq: json.threeDsInfo.creq,
        })
      } else if (json.challengeUrl && json.status === 'action_required') {
        setChallengeUrl(json.challengeUrl)
      }
      // Redirect ao aprovar é responsabilidade exclusiva do polling — evita double-push
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }

  function copiarPix() {
    if (!orderData?.qrCode) return
    navigator.clipboard.writeText(orderData.qrCode).catch(() => {/* fallback silencioso */})
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const pagamentoAprovado = orderData && ['approved', 'processed', 'accredited'].includes(orderData.status)

  const inputStyle = {
    backgroundColor: 'var(--wiz-input-bg)',
    borderColor: 'var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  if (presente.status_ativo) {
    return (
      <div className="wizard-theme min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: 'var(--wiz-bg)' }}>
        <div
          className="w-full max-w-md rounded-2xl p-8 text-center space-y-4"
          style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
        >
          <p className="text-3xl">♡</p>
          <h2 className="font-display font-bold text-lg" style={{ color: 'var(--wiz-text)' }}>
            Presente já ativo!
          </h2>
          <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
            O presente para {destinatarioDisplay} já foi ativado com sucesso.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full py-3 rounded-xl font-semibold text-sm text-white"
            style={{ backgroundColor: 'var(--wiz-rose)' }}
          >
            Ver meu presente
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="wizard-theme min-h-screen" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      {/* Header */}
      <header
        className="fixed top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-4 md:px-8 border-b"
        style={{ backgroundColor: 'var(--wiz-card)', borderColor: 'var(--wiz-border)' }}
      >
        <a
          href="https://www.espacoamori.com"
          className="flex items-center gap-1.5 font-display font-semibold text-lg tracking-tight"
          style={{ color: 'var(--wiz-text)' }}
        >
          Espaço<span style={{ color: 'var(--wiz-rose)' }}>AmOri</span>
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-2 h-2 -mt-3" style={{ color: 'var(--wiz-gold)' }}>
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
          </svg>
        </a>
        <button
          onClick={() => router.push('/criar')}
          className="text-sm px-3 py-1.5 rounded-full border transition hover:opacity-70"
          style={{ color: 'var(--wiz-muted)', borderColor: 'var(--wiz-border)' }}
        >
          ← Voltar
        </button>
      </header>

      {/* Conteúdo */}
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-lg mx-auto space-y-6">
          <div>
            <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--wiz-text)' }}>
              Finalizar compra
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--wiz-muted)' }}>
              Presente para {destinatarioDisplay}
            </p>
          </div>

          {/* Resumo do pedido */}
          <div
            className="rounded-2xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
              Resumo do pedido
            </p>
            <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-text)' }}>
              <span>{nomePlano(planoTipo)}</span>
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

          {/* QR PIX inline */}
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

          {/* Cartão em processamento */}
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

          {/* Formulário (antes de criar order) */}
          {!orderData && (
            <>
              {/* Seleção de plano (migrada do wizard — Fase 3) */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
                  Escolha seu plano
                </p>
                <div className="grid gap-2" role="radiogroup" aria-label="Plano do presente">
                  {PLANOS_CHECKOUT.map((p) => {
                    const selected = planoTipo === p.tipo
                    return (
                      <button
                        key={p.tipo}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => selectPlano(p.tipo)}
                        className="text-left rounded-xl border-2 p-3.5 transition-all flex items-center justify-between gap-3 hover:-translate-y-0.5"
                        style={{
                          borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                          backgroundColor: selected ? 'rgba(201,122,142,0.08)' : 'var(--wiz-card)',
                        }}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
                              {nomePlano(p.tipo)}
                            </span>
                            {p.destaque && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                                style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}
                              >
                                {p.destaque}
                              </span>
                            )}
                          </div>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{`${p.prefixo}${limiteFotosPlano(p.tipo)} fotos · ${validadeLabel(p.tipo)}`}</p>
                        </div>
                        <span
                          className="text-base font-bold whitespace-nowrap"
                          style={{ color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}
                        >
                          R$ {precoPlano(p.tipo)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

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

                {metodo === 'cartao' && (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      if (!customerEmail.trim()) { setError('E-mail é obrigatório'); return }
                      brickApiRef.current?.setAmount(total)
                      brickApiRef.current?.setPayerEmail(customerEmail)
                      brickApiRef.current?.setVisible(true)
                    }}
                    disabled={loading}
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

          {/* Sucesso inline (caso polling não redirecione a tempo) */}
          {pagamentoAprovado && (
            <div className="rounded-xl p-4 text-center text-sm" style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: '#16A34A' }}>
              ♡ Pagamento confirmado! Redirecionando...
            </div>
          )}

          {/* 3DS — Status Screen Brick nativo quando possível */}
          {threeDsInfo && orderData?.paymentId && (
            <div className="space-y-3">
              <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
                Autenticação segura do banco
              </p>
              <CheckoutStatusScreen
                paymentId={orderData.paymentId}
                publicKey={process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY || ''}
                threeDsInfo={threeDsInfo}
              />
              <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
                Complete a verificação acima. Após concluir, seu pagamento será processado.
              </p>
            </div>
          )}

          {/* 3DS — Fallback iframe para challenge legado */}
          {challengeUrl && !threeDsInfo && (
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
              disabled={loading || !customerEmail.trim()}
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

          <CheckoutTrustFooter
            planName={nomePlano(planoTipo)}
            planPrice={total}
            paymentMethod={metodo === 'cartao' ? 'card' : 'pix'}
            variant="full"
          />
        </div>
      </div>

      {/* Overlay do Brick de cartão — persistente fora do fluxo de scroll */}
      <MpBrickContainer apiRef={brickApiRef} />
    </div>
  )
}
