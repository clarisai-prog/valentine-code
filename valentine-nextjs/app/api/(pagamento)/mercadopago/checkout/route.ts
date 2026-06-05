import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireUser } from '@/lib/auth/auth'
import { errors } from '@/lib/errors'
import { readJson, getClientIp } from '@/lib/http'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'
import { z } from 'zod'
import { createPayment, MercadoPagoError, validateAccessToken } from '@/lib/pagamento/mercadoPagoClient'
import { aplicarCupom } from '@/lib/pagamento/cupomService'
import { PLANO_PRECOS, PLANO_NOMES } from '@/lib/presente/presenteConfig'
import { getPlanos, getPlanoRecursos, getRecursosPreco } from '@/lib/presente/planosService'
import { env } from '@/lib/env'

export const runtime = 'nodejs'

const CheckoutBodySchema = z.object({
  presenteId: z.string().uuid(),
  planoTipo: z.number().int().min(1).max(3),
  // Upgrade pós-pago: cobra o delta e sobe para planoDestino (via trigger no webhook).
  upgrade: z.boolean().default(false),
  planoDestino: z.number().int().min(1).max(3).optional(),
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
  cardBin: z.string().optional(),
  cardLastFour: z.string().optional(),
  cardholderName: z.string().optional(),
  deviceSessionId: z.string().optional(),
})

export const POST = withApi('mercadopago.checkout.create', async (req, { log }) => {
  log.info('checkout.step0_start')

  if (!env.MERCADO_PAGO_ACCESS_TOKEN) {
    throw errors.notImplemented('Mercado Pago não configurado. Adicione MERCADO_PAGO_ACCESS_TOKEN no painel da Vercel.')
  }

  const tokenCheck = validateAccessToken(env.MERCADO_PAGO_ACCESS_TOKEN)
  if (!tokenCheck.valid) {
    throw errors.notImplemented(tokenCheck.reason)
  }
  log.info('checkout.step1_token_ok', { tokenPrefix: env.MERCADO_PAGO_ACCESS_TOKEN?.slice(0, 7) })

  // Autenticação obrigatória — withApi não força auth
  const user = await requireUser()
  log.info('checkout.step2_auth_ok', { userId: user.id })

  const ip = getClientIp(req)
  await enforceRateLimitDistributed(`mp_checkout:${ip}`, 10, 60_000)
  log.info('checkout.step3_rate_limit_ok')

  const body = CheckoutBodySchema.parse(await readJson(req))
  log.info('checkout.step4_body_parsed', { presenteId: body.presenteId, metodo: body.metodo })

  const db = supabaseAdmin()
  log.info('checkout.step5_db_connected')

  // Buscar presente e validar propriedade
  const { data: presente, error: presenteErr } = await db
    .from('presentes')
    .select('id, usuario_id, plano_tipo, nome_destinatario, addon_jogo, addon_ceu_estelar, addon_momento_final, status_ativo')
    .eq('id', body.presenteId)
    .single()

  if (presenteErr || !presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden('Acesso negado')
  // Valor a partir do DB (fonte de verdade; ignora body para segurança).
  // Preços/inclusos vêm do loader (tabela `planos`/`plano_recursos`) — com fallback
  // para as constantes se a migration ainda não rodou (comportamento idêntico).
  const planoAtual = (presente.plano_tipo ?? 2) as 1 | 2 | 3
  const isUpgrade = body.upgrade === true

  const planos = await getPlanos()
  const precoDe = (t: number): number => planos.find((p) => p.tipo === t)?.preco ?? PLANO_PRECOS[t] ?? 0
  const nomeDe = (t: number): string => planos.find((p) => p.tipo === t)?.nome ?? PLANO_NOMES[t] ?? `Plano ${t}`

  let total: number
  let tipoPagamento: 'plano' | 'upgrade' = 'plano'
  let planoDestino: 1 | 2 | 3 | null = null
  let planoTipo: 1 | 2 | 3 = planoAtual

  if (isUpgrade) {
    // Upgrade só faz sentido em presente já pago; cobra o delta e bloqueia downgrade.
    if (!presente.status_ativo) throw errors.badRequest('Presente ainda não foi pago — use a troca de plano')
    const destino = body.planoDestino as 1 | 2 | 3 | undefined
    if (!destino) throw errors.badRequest('planoDestino é obrigatório no upgrade')
    const delta = precoDe(destino) - precoDe(planoAtual)
    if (delta <= 0) throw errors.badRequest('Upgrade inválido: escolha um plano superior ao atual')
    total = delta
    tipoPagamento = 'upgrade'
    planoDestino = destino
    planoTipo = destino
  } else {
    if (presente.status_ativo) throw errors.conflict('Presente já está ativo')
    // Cobra cada upsell marcado SÓ quando o recurso é 'upsell' no plano (incluído = grátis).
    const matriz = await getPlanoRecursos(planoAtual)
    const precosUpsell = await getRecursosPreco()
    total = precoDe(planoAtual)
    if (presente.addon_jogo && matriz.jornada === 'upsell') total += precosUpsell.jornada
    if (presente.addon_ceu_estelar && matriz.ceu_estelar === 'upsell') total += precosUpsell.ceu_estelar
    if (presente.addon_momento_final && matriz.momento_final === 'upsell') total += precosUpsell.momento_final
  }
  log.info('checkout.step6_presente_ok', { presenteId: presente.id, upgrade: isUpgrade })

  let desconto = 0
  let cupomId: string | null = null
  if (body.cupomCodigo && !isUpgrade) {
    const aplicado = await aplicarCupom(body.cupomCodigo, total, planoTipo, presente.usuario_id)
    if (aplicado) {
      desconto = aplicado.valorDesconto
      cupomId = aplicado.cupom.id
      total = aplicado.valorFinal
    }
  }

  if (total <= 0) {
    throw errors.badRequest('Valor total deve ser maior que zero')
  }
  log.info('checkout.step7_valor_calculado', { total, desconto, cupomId })

  // Validar cartão
  if (body.metodo === 'cartao' && !body.cardToken) {
    throw errors.validation({ cardToken: ['Token do cartão é obrigatório para pagamento com cartão'] })
  }

  // Criar registro de pagamento
  const { data: pagamento, error: pagamentoErr } = await db
    .from('pagamentos_presentes')
    .insert({
      presente_id: presente.id,
      tipo: tipoPagamento,
      plano_destino: planoDestino,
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
  log.info('checkout.step8_pagamento_criado', { pagamentoId: pagamento.id })

  const externalRef = `presente-${presente.id}-pag-${pagamento.id}`
  const idempotencyKey = pagamento.id
  const notificationUrl = `${env.NEXT_PUBLIC_BASE_URL}/api/mercadopago/webhook?source_news=webhooks`

  const isSandbox = env.MERCADO_PAGO_ACCESS_TOKEN?.startsWith('TEST-') ?? false
  const fallbackEmail = isSandbox ? 'test@testuser.com' : 'comprador@espacoamori.com'

  log.info('checkout.step9_antes_mp', { externalRef, notificationUrl, isSandbox })
  try {
    // Usar Payments API v1 (oficial para Card Payment Brick)
    const mpPayment = await createPayment({
      accessToken: env.MERCADO_PAGO_ACCESS_TOKEN,
      externalReference: externalRef,
      totalAmount: total,
      payerEmail: body.payerEmail ?? body.customerEmail ?? fallbackEmail,
      payerName: body.customerName,
      ...(body.payerIdentification?.number ? { payerCpf: body.payerIdentification.number } : {}),
      paymentMethodId: body.metodo === 'pix' ? 'pix' : (body.cardBrand ?? 'master'),
      ...(body.cardToken ? { cardToken: body.cardToken } : {}),
      ...(body.metodo === 'cartao' ? { installments: body.installments } : {}),
      notificationUrl,
      idempotencyKey,
      deviceSessionId: body.deviceSessionId,
      description: `${isUpgrade ? 'Upgrade de plano' : 'Plano'} AmOri — ${nomeDe(planoTipo)} (Presente ${presente.id})`,
      additionalInfo: {
        items: [{
          id: presente.id,
          title: `${isUpgrade ? 'Upgrade de plano' : 'Plano'} AmOri — ${nomeDe(planoTipo)}`,
          description: `Presente digital para ${presente.nome_destinatario || 'destinatário'}`,
          quantity: 1,
          unit_price: total,
        }],
        payer: {
          first_name: body.customerName?.split(' ')[0] || undefined,
          last_name: body.customerName?.split(' ').slice(1).join(' ') || undefined,
          phone: undefined,
        },
      },
    })
    log.info('checkout.step10_mp_payment_criado', { paymentId: mpPayment.id, status: mpPayment.status })

    // Atualizar pagamento com transacao_id e resposta bruta
    await db
      .from('pagamentos_presentes')
      .update({
        transacao_id: mpPayment.id,
        gateway_raw: mpPayment as unknown as import('@/lib/db-types').Json,
      })
      .eq('id', pagamento.id)

    // Extrair dados PIX
    const pixData = mpPayment.point_of_interaction?.transaction_data
    const qrCode = pixData?.qr_code ?? null
    const qrCodeBase64 = pixData?.qr_code_base64 ?? null
    const ticketUrl = pixData?.ticket_url ?? null

    // Extrair dados 3DS (challenge do banco)
    const threeDsInfo = mpPayment.three_ds_info
      ? {
          externalResourceURL: mpPayment.three_ds_info.external_resource_url,
          creq: mpPayment.three_ds_info.creq,
        }
      : null
    const challengeUrl = mpPayment.transaction_details?.external_resource_url ?? null

    log.info('mercadopago.payment.created', { paymentId: mpPayment.id, status: mpPayment.status, presenteId: presente.id })

    return jsonOk({
      orderId: mpPayment.id,
      status: mpPayment.status,
      statusDetail: mpPayment.status_detail,
      paymentId: mpPayment.id,
      qrCode,
      qrCodeBase64,
      ticketUrl,
      challengeUrl,
      threeDsInfo,
      total,
      desconto,
      metodo: body.metodo,
    })
  } catch (err) {
    if (err instanceof MercadoPagoError) {
      log.error('mercadopago.payment.failed', { status: err.status, message: err.message })
      throw errors.upstream(`Mercado Pago: ${err.message}`)
    }
    log.error('checkout.unexpected_error', { err: err instanceof Error ? err.message : String(err) })
    throw err
  }
})
