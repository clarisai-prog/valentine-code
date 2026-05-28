import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { readJson, getClientIp } from '@/lib/http'
import { enforceRateLimitDistributed } from '@/lib/infra/rateLimitRedis'
import { z } from 'zod'
import { createOrder, MercadoPagoError } from '@/lib/pagamento/mercadoPagoClient'
import { aplicarCupom } from '@/lib/pagamento/cupomService'
import { PLANO_PRECOS, ADDON_PRECOS, PLANO_INCLUI_ADDONS } from '@/lib/presente/presenteConfig'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const CheckoutBodySchema = z.object({
  presenteId: z.string().uuid(),
  planoTipo: z.number().int().min(1).max(3),
  addJornada: z.boolean().default(false),
  addCeuEstelar: z.boolean().default(false),
  addMomentoFinal: z.boolean().default(false),
  metodo: z.enum(['pix', 'cartao']),
  cupomCodigo: z.string().optional(),
  customerName: z.string().min(2).max(120).optional(),
  customerEmail: z.string().email('E-mail inválido').min(1, 'E-mail é obrigatório'),
  cardToken: z.string().optional(),
  cardBrand: z.string().optional(),
  cardType: z.enum(['credit_card', 'debit_card', 'prepaid_card']).optional(),
  installments: z.number().int().min(1).max(24).optional().default(1),
  payerEmail: z.string().email().optional(),
  payerIdentification: z.object({
    type: z.string(),
    number: z.string(),
  }).optional(),
})

export const POST = withApi('mercadopago.checkout.create', async (req, { log }) => {
  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado. Adicione MERCADO_PAGO_ACCESS_TOKEN.')
  }

  const ip = getClientIp(req)
  await enforceRateLimitDistributed(`mp_checkout:${ip}`, 10, 60_000)

  const body = CheckoutBodySchema.parse(await readJson(req))

  const db = supabaseAdmin()

  // Buscar presente
  const { data: presente, error: presenteErr } = await db
    .from('presentes')
    .select('id, usuario_id, plano_tipo, addon_jogo, addon_ceu_estelar, addon_momento_final, status_ativo')
    .eq('id', body.presenteId)
    .single()

  if (presenteErr || !presente) throw errors.notFound('Presente não encontrado')

  // Calcular valor
  const base = PLANO_PRECOS[body.planoTipo] ?? PLANO_PRECOS[2]
  const inclusos = PLANO_INCLUI_ADDONS[body.planoTipo] ?? []

  let total = base
  if (body.addJornada && !inclusos.includes('jornada')) total += ADDON_PRECOS.jornada
  if (body.addCeuEstelar && !inclusos.includes('ceu_estelar')) total += ADDON_PRECOS.ceu_estelar
  if (body.addMomentoFinal && !inclusos.includes('momento_final')) total += ADDON_PRECOS.momento_final

  let desconto = 0
  let cupomId: string | null = null
  if (body.cupomCodigo) {
    const aplicado = await aplicarCupom(body.cupomCodigo, total, body.planoTipo as 1 | 2 | 3, presente.usuario_id)
    if (aplicado) {
      desconto = aplicado.valorDesconto
      cupomId = aplicado.cupom.id
      total = aplicado.valorFinal
    }
  }

  if (total <= 0) {
    throw errors.badRequest('Valor total deve ser maior que zero')
  }

  // Validar cartão
  if (body.metodo === 'cartao' && !body.cardToken) {
    throw errors.validation({ cardToken: ['Token do cartão é obrigatório para pagamento com cartão'] })
  }

  // Criar registro de pagamento
  const { data: pagamento, error: pagamentoErr } = await db
    .from('pagamentos_presentes')
    .insert({
      presente_id: presente.id,
      tipo: 'plano',
      valor: total,
      metodo: body.metodo === 'pix' ? 'mercadopago_pix' : 'mercadopago_cartao',
      status: 'pendente',
      cupom_id: cupomId,
      valor_desconto: desconto,
    })
    .select('id')
    .single()

  if (pagamentoErr || !pagamento) {
    log.error('db_insert_pagamento', { err: pagamentoErr })
    throw errors.internal('Falha ao registrar pagamento')
  }

  const externalRef = `presente-${presente.id}-pag-${pagamento.id}`
  const idempotencyKey = pagamento.id
  const notificationUrl = `${env.NEXT_PUBLIC_BASE_URL}/api/mercadopago/webhook?source_news=webhooks`

  const isSandbox = env.MERCADO_PAGO_ACCESS_TOKEN?.startsWith('TEST-') ?? false
  const fallbackEmail = isSandbox ? 'test@testuser.com' : 'comprador@espacoamori.com'

  try {
    const order = await createOrder({
      accessToken: env.MERCADO_PAGO_ACCESS_TOKEN,
      externalReference: externalRef,
      totalAmount: total,
      payerEmail: body.payerEmail ?? body.customerEmail ?? fallbackEmail,
      payerName: body.customerName,
      ...(isSandbox && body.metodo === 'pix' ? { payerFirstName: 'APRO' } : {}),
      ...(body.payerIdentification?.number ? { payerCpf: body.payerIdentification.number } : {}),
      paymentMethod: {
        id: body.metodo === 'pix' ? 'pix' : (body.cardBrand ?? 'master'),
        type: body.metodo === 'pix' ? 'bank_transfer' : (body.cardType ?? 'credit_card'),
        ...(body.cardToken ? { token: body.cardToken } : {}),
        ...(body.metodo === 'cartao' ? { installments: body.installments } : {}),
      },
      ...(body.metodo === 'cartao'
        ? {
            transactionSecurity: {
              validation: 'on_fraud_risk',
              liability_shift: 'required',
            },
          }
        : {}),
      notificationUrl,
      idempotencyKey,
    })

    // Atualizar pagamento com transacao_id e resposta bruta
    await db
      .from('pagamentos_presentes')
      .update({
        transacao_id: order.id,
        gateway_raw: order as unknown as import('@/lib/db-types').Json,
      })
      .eq('id', pagamento.id)

    const pixPayment = order.transactions?.payments?.find(
      (p) => p.payment_method?.qr_code || p.payment_method?.qr_code_base64
    )

    // Extrair challenge URL para 3DS
    const firstPayment = order.transactions?.payments?.[0]
    const txSecurity = firstPayment?.payment_method?.transaction_security as Record<string, unknown> | undefined
    const challengeUrl = typeof txSecurity?.url === 'string' ? txSecurity.url : null

    log.info('mercadopago.order.created', { orderId: order.id, status: order.status, presenteId: presente.id })

    return jsonOk({
      orderId: order.id,
      status: order.status,
      statusDetail: order.status_detail,
      paymentId: pixPayment?.id ?? (firstPayment?.id ?? null),
      qrCode: pixPayment?.payment_method?.qr_code ?? null,
      qrCodeBase64: pixPayment?.payment_method?.qr_code_base64 ?? null,
      ticketUrl: pixPayment?.payment_method?.ticket_url ?? null,
      challengeUrl,
      total,
      desconto,
      metodo: body.metodo,
    })
  } catch (err) {
    if (err instanceof MercadoPagoError) {
      log.error('mercadopago.order.failed', { status: err.status, message: err.message })
      throw errors.upstream(`Mercado Pago: ${err.message}`)
    }
    throw err
  }
})
