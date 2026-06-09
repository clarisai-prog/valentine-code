'use client'

// Lógica do checkout extraída de app/checkout/CheckoutClient.tsx (vivo) para a
// pele nova (CheckoutNovoClient) consumir SEM tocar o componente de produção.
// Cópia fiel do comportamento — estados, efeitos (MP init, security/Device ID,
// callbacks do Brick, 3DS, polling), preço data-driven e ações. A duplicação some
// no flip (quando o vivo migra para este hook num passo só). PT-BR.
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { initMercadoPago } from '@mercadopago/sdk-react'
import type { MpBrickApi } from '@/app/checkout/_components/MpBrickContainer'
import { getRejectionMessage } from '@/lib/pagamento/mpRejectionMessages'
import { PLANO_PRECOS, PLANO_NOMES, ADDON_PRECOS, PLANO_INCLUI_ADDONS, PLANO_LIMITE_FOTOS, PLANO_VALIDADE } from '@/lib/presente/presenteConfig'
import { usePlanos } from '@/hooks/usePlanos'

let mpInitialized = false

// Seletor de plano no checkout (o plano saiu do wizard). Prefixo descritivo por
// plano; o restante (fotos · validade) é montado em runtime a partir do loader.
export const PLANOS_CHECKOUT: { tipo: 1 | 2 | 3; destaque?: string; prefixo: string }[] = [
  { tipo: 1, prefixo: '' },
  { tipo: 2, destaque: 'Mais escolhido', prefixo: 'Universo temático · ' },
  { tipo: 3, prefixo: 'Tudo + Proposta e Mapa das Estrelas · ' },
]

export interface CheckoutPresente {
  id: string
  plano_tipo: 1 | 2 | 3
  addon_jogo: boolean // DB column (Jornada Jogável)
  addon_ceu_estelar: boolean
  addon_momento_final: boolean
  status_ativo: boolean
  nome_destinatario: string
}

export interface OrderData {
  orderId: string
  paymentId: string | null
  status: string
  total: number
  qrCode: string | null
  qrCodeBase64: string | null
  ticketUrl: string | null
}

type CardData = {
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
}

export function useCheckout(presente: CheckoutPresente) {
  const router = useRouter()
  const brickApiRef = useRef<MpBrickApi | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [planoTipo, setPlanoTipo] = useState<1 | 2 | 3>(presente.plano_tipo)
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix')
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [descontoAplicado, setDescontoAplicado] = useState<number | null>(null)
  const [cupomAplicadoMsg, setCupomAplicadoMsg] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [orderData, setOrderData] = useState<OrderData | null>(null)
  const [challengeUrl, setChallengeUrl] = useState<string | null>(null)
  const [threeDsInfo, setThreeDsInfo] = useState<{ externalResourceURL: string; creq: string } | null>(null)
  const [copiado, setCopiado] = useState(false)
  const [deviceSessionId, setDeviceSessionId] = useState<string | null>(null)
  const orderDataRef = useRef<OrderData | null>(null)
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
    return () => { clearInterval(interval) }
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

  // Sincroniza callbacks do Brick de cartão (refs não são reativas → fora do deps)
  useEffect(() => {
    const api = brickApiRef?.current
    if (!api) return
    api.setOnSubmit(async (cardData) => { await iniciarPagamento(cardData) })
    api.setOnError((err) => {
      if (err.message === '__CLOSE_BRICK__') { api.setVisible(false); return }
      api.setVisible(false) // fecha o overlay em qualquer erro real
      setError(err.message ?? 'Erro no formulário de cartão')
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerEmail, metodo, cupomCodigo, descontoAplicado, planoTipo])

  // 3DS listener
  useEffect(() => {
    if (!challengeUrl) return
    const handler = (e: MessageEvent) => { if (e.data?.status === 'COMPLETE') setChallengeUrl(null) }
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
        if (metodo === 'pix') { setError('PIX expirado. Gere um novo código.'); setOrderData(null) }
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
            setError(getRejectionMessage(json.statusDetail))
            setOrderData(null)
          }
        }
      } catch { /* ignora erros de rede no polling */ }
    }, 5000)
    return timer
  }, [metodo, router])

  useEffect(() => {
    if (!orderData) return
    const terminal = ['approved', 'processed', 'accredited', 'rejected', 'cancelled', 'refunded', 'charged_back', 'expired', 'failed']
    if (terminal.includes(orderData.status)) return
    const timer = startPolling(orderData.paymentId ?? orderData.orderId)
    return () => clearInterval(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderData?.paymentId ?? orderData?.orderId, startPolling])

  function selectPlano(tipo: 1 | 2 | 3) {
    if (tipo === planoTipo) return
    setPlanoTipo(tipo)
    setDescontoAplicado(null)
    setCupomAplicadoMsg(null)
  }

  // Grava o plano escolhido no DB ANTES de cobrar (o server recalcula a partir do DB).
  async function patchPlano(tipo: 1 | 2 | 3): Promise<boolean> {
    try {
      const res = await fetch(`/api/presentes/${presente.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plano_tipo: tipo }),
      })
      return res.ok
    } catch { return false }
  }

  // Dispara a leitura de destino (Modo Destino) no máximo uma vez por sessão.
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
      if (!res.ok || !json.valido) { setCupomAplicadoMsg(json.mensagem ?? 'Cupom inválido'); return }
      setDescontoAplicado(json.valorDesconto ?? 0)
      setCupomAplicadoMsg(`Cupom aplicado: -R$ ${(json.valorDesconto ?? 0).toFixed(2)}`)
    } catch { setCupomAplicadoMsg('Erro ao validar cupom') }
  }

  // Extraído do onClick inline do botão "Limpar" — comportamento idêntico.
  function limparCupom() {
    setCupomCodigo('')
    setDescontoAplicado(null)
    setCupomAplicadoMsg(null)
  }

  async function iniciarPagamento(cardData?: CardData) {
    if (!customerEmail.trim()) { setError('E-mail é obrigatório'); return }
    setLoading(true)
    setError(null)
    setOrderData(null)
    setChallengeUrl(null)
    try {
      const planoOk = await patchPlano(planoTipo)
      if (!planoOk) { setError('Não consegui salvar o plano escolhido. Tente novamente.'); return }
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

      if (metodo === 'cartao') brickApiRef.current?.setVisible(false)

      if (json.threeDsInfo?.externalResourceURL && json.threeDsInfo?.creq) {
        setThreeDsInfo({ externalResourceURL: json.threeDsInfo.externalResourceURL, creq: json.threeDsInfo.creq })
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

  // Extraído do onClick inline do botão "Pagar com cartão" — abre o Brick.
  function abrirBrickCartao() {
    if (!customerEmail.trim()) { setError('E-mail é obrigatório'); return }
    brickApiRef.current?.setAmount(total)
    brickApiRef.current?.setPayerEmail(customerEmail)
    brickApiRef.current?.setVisible(true)
  }

  function copiarPix() {
    if (!orderData?.qrCode) return
    navigator.clipboard.writeText(orderData.qrCode).catch(() => {/* fallback silencioso */})
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  const pagamentoAprovado = !!orderData && ['approved', 'processed', 'accredited'].includes(orderData.status)

  return {
    // estado + setters usados pela casca
    loading, error, setError,
    planoTipo, metodo, setMetodo,
    cupomCodigo, setCupomCodigo, descontoAplicado, cupomAplicadoMsg,
    customerName, setCustomerName, customerEmail, setCustomerEmail,
    orderData, challengeUrl, threeDsInfo, copiado,
    // derivados
    destinatarioDisplay, base, extras, subtotal, total,
    precoPlano, nomePlano, limiteFotosPlano, validadeLabel,
    pagamentoAprovado,
    // ações
    selectPlano, aplicarCupom, limparCupom, iniciarPagamento, abrirBrickCartao, copiarPix,
    // ref do Brick
    brickApiRef,
  }
}
