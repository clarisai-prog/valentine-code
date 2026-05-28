import { NextRequest } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { errors } from '@/lib/errors'
import { createPixOrder, createCardOrder, extractPixQrCode } from '@/lib/pagamento/pagbankClient'
import { aplicarCupom } from '@/lib/pagamento/cupomService'
import {
  getPresenteById,
  createPagamentoPendente,
  updatePresente,
  PLANO_PRECOS,
} from '@/lib/presente/presenteRepository'
import { PLANO_NOMES, ADDON_PRECOS, PLANO_INCLUI_ADDONS } from '@/lib/presente/presenteConfig'
import { env } from '@/lib/env'
import { enforceRateLimitDistributed } from '@/lib/infra/rateLimitRedis'

export const runtime = 'nodejs'

const bodySchema = z.object({
  presenteId: z.string().uuid(),
  planoTipo: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  addJornada: z.boolean(),
  addCeuEstelar: z.boolean(),
  addMomentoFinal: z.boolean(),
  metodo: z.enum(['pix', 'cartao']),
  customerName: z.string().min(3).max(120),
  taxId: z.string().min(11).max(14).transform((v) => v.replace(/\D/g, '')),
  cardId: z.string().optional(), // token PagBank.js — obrigatório se metodo=cartao
  cupomCodigo: z.string().optional(),
})

// Rejeita explicitamente payloads que ainda enviem dados raw de cartão.
// Isso força o frontend a usar tokenização via PagBank.js.
function rejectRawCard(body: unknown): void {
  if (typeof body !== 'object' || body === null) return
  const b = body as Record<string, unknown>
  const rawFields = ['cardNumber', 'cardHolder', 'cardExpiry', 'cardCvv']
  const hasRaw = rawFields.some((f) => b[f] !== undefined)
  if (hasRaw) {
    throw errors.badRequest('Dados raw de cartão não são aceitos. Utilize tokenização via PagBank.js (cardId).')
  }
}

export const POST = withApi('pagbank/checkout', async (req: NextRequest, { ip }) => {
  await enforceRateLimitDistributed(`checkout:ip:${ip}`, 10, 60 * 1000)
  const user = await requireUser()
  if (!user.email) {
    throw errors.badRequest('E-mail do usuário não encontrado. Complete seu perfil antes de prosseguir.')
  }
  const rawBody = await req.json()
  rejectRawCard(rawBody)
  const body = bodySchema.parse(rawBody)

  if (!env.PAGBANK_TOKEN) {
    throw errors.upstream('Pagamento temporariamente indisponível — PAGBANK_TOKEN não configurado')
  }

  const presente = await getPresenteById(body.presenteId)
  if (!presente || presente.usuario_id !== user.id) {
    throw errors.notFound('Presente não encontrado')
  }
  if (presente.status_ativo) {
    throw errors.badRequest('Este presente já está ativo')
  }

  const precoPlano = PLANO_PRECOS[body.planoTipo]
  const inclusos = PLANO_INCLUI_ADDONS[body.planoTipo] ?? []

  const extras = [
    body.addJornada && !inclusos.includes('jornada') ? ADDON_PRECOS.jornada : 0,
    body.addCeuEstelar && !inclusos.includes('ceu_estelar') ? ADDON_PRECOS.ceu_estelar : 0,
    body.addMomentoFinal && !inclusos.includes('momento_final') ? ADDON_PRECOS.momento_final : 0,
  ]
  const totalExtras = extras.reduce((a, b) => a + b, 0)
  const subtotalBrl = precoPlano + totalExtras

  // Aplicar cupom de desconto
  let cupomAplicado: Awaited<ReturnType<typeof aplicarCupom>> = null
  if (body.cupomCodigo) {
    cupomAplicado = await aplicarCupom(body.cupomCodigo, subtotalBrl, body.planoTipo, user.id)
    if (!cupomAplicado) {
      throw errors.badRequest('Cupom inválido, expirado ou não aplicável a esta compra.')
    }
  }

  const totalBrl = cupomAplicado ? cupomAplicado.valorFinal : subtotalBrl
  const totalCents = Math.round(totalBrl * 100)

  const partes = [`Espaço AmOri — ${nomePlano(body.planoTipo)}`]
  if (body.addJornada) partes.push('Jornada Jogável')
  if (body.addCeuEstelar) partes.push('Céu Estelar')
  if (body.addMomentoFinal) partes.push('Momento Final')
  const nomeItem = partes.join(' + ')

  const webhookUrl = `${env.NEXT_PUBLIC_BASE_URL}/api/pagbank/webhook`
  const referenceId = `presente-${body.presenteId}-${Date.now()}`

  const pagamentoPendentePayload: {
    presente_id: string
    tipo: 'plano'
    transacao_id: string
    valor: number
    metodo: 'pix' | 'cartao'
    status: 'pendente'
    pagbank_order: import('@/lib/db-types').Json
    cupom_id?: string
    valor_desconto?: number
  } = {
    presente_id: body.presenteId,
    tipo: 'plano',
    transacao_id: '',
    valor: totalBrl,
    metodo: body.metodo,
    status: 'pendente',
    pagbank_order: {} as import('@/lib/db-types').Json,
  }

  if (cupomAplicado) {
    pagamentoPendentePayload.cupom_id = cupomAplicado.cupom.id
    pagamentoPendentePayload.valor_desconto = cupomAplicado.valorDesconto
  }

  if (body.metodo === 'cartao') {
    if (!body.cardId) throw errors.badRequest('cardId é obrigatório para pagamento com cartão')

    const order = await createCardOrder({
      referenceId,
      customerName: body.customerName,
      customerEmail: user.email!,
      customerTaxId: body.taxId,
      itemName: nomeItem,
      amountCents: totalCents,
      cardId: body.cardId,
      webhookUrl,
    })

    pagamentoPendentePayload.transacao_id = order.id
    pagamentoPendentePayload.pagbank_order = order as unknown as import('@/lib/db-types').Json
    await createPagamentoPendente(pagamentoPendentePayload)

    return jsonOk({
      orderId: order.id,
      metodo: 'cartao',
      status: order.charges[0]?.status ?? 'WAITING',
      amountBrl: totalBrl,
      subtotalBrl,
      descontoBrl: cupomAplicado?.valorDesconto ?? 0,
      cupomCodigo: cupomAplicado?.cupom.codigo ?? null,
    })
  }

  // Pix (padrão)
  const order = await createPixOrder({
    referenceId,
    customerName: body.customerName,
    customerEmail: user.email!,
    customerTaxId: body.taxId,
    itemName: nomeItem,
    amountCents: totalCents,
    webhookUrl,
    expirationMinutes: 60,
  })

  const qrCode = extractPixQrCode(order)
  if (!qrCode) throw errors.upstream('PagBank não retornou QR Code Pix')

  pagamentoPendentePayload.transacao_id = order.id
  pagamentoPendentePayload.pagbank_order = order as unknown as import('@/lib/db-types').Json
  await createPagamentoPendente(pagamentoPendentePayload)

  return jsonOk({
    orderId: order.id,
    metodo: 'pix',
    pixCopyPaste: qrCode.text,
    pixQrCodeUrl: qrCode.links.find((l) => l.rel === 'QRCODE.PNG')?.href ?? null,
    expiresAt: qrCode.expiration_date,
    amountBrl: totalBrl,
    subtotalBrl,
    descontoBrl: cupomAplicado?.valorDesconto ?? 0,
    cupomCodigo: cupomAplicado?.cupom.codigo ?? null,
  })
})

function nomePlano(tipo: 1 | 2 | 3): string {
  return PLANO_NOMES[tipo] ?? 'Plano'
}
