import { NextRequest, NextResponse } from 'next/server'
import { getOrder, isOrderPaid } from '@/lib/pagbank'
import { logger } from '@/lib/logger'
import {
  getPagamentoByTransacao,
  updatePagamentoStatus,
  activatePresente,
  getPresenteById,
  updatePresente,
  JOGO_PRECOS,
} from '@/lib/presenteRepository'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE1ConfirmacaoPagamento } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const log = logger.child({ route: 'pagbank/webhook' })

interface PagBankNotification {
  id: string
  reference_id?: string
  type?: string
}

async function verifyPagBankSignature(req: NextRequest, rawBody: string): Promise<boolean> {
  const secret = process.env.PAGBANK_WEBHOOK_SECRET
  if (!secret) {
    // Em dev sem secret configurado, aceita mas loga aviso
    if (process.env.NODE_ENV !== 'production') return true
    log.warn('webhook_secret_ausente', {})
    return false
  }

  const signature = req.headers.get('x-pagbank-signature') ?? req.headers.get('x-signature')
  if (!signature) return false

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody))
  const expected = Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  // Comparação em tempo constante
  const sig = signature.toLowerCase().replace(/^sha256=/, '')
  if (sig.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i)
  return diff === 0
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text()

  if (!(await verifyPagBankSignature(req, rawBody))) {
    log.warn('webhook_signature_invalida', {})
    return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 })
  }

  let body: PagBankNotification
  try {
    body = JSON.parse(rawBody) as PagBankNotification
  } catch {
    return NextResponse.json({ error: 'Payload inválido' }, { status: 400 })
  }

  const resourceId = body.id
  if (!resourceId) return NextResponse.json({ error: 'ID ausente' }, { status: 400 })

  log.info('webhook_received', { id: resourceId, type: body.type })

  try {
    if (resourceId.startsWith('ORDE_') || body.type === 'ORDER') {
      await handleOrderNotification(resourceId)
    } else {
      log.info('webhook_unhandled', { id: resourceId, type: body.type })
    }
  } catch (err) {
    log.error('webhook_handler_failed', { id: resourceId, err: (err as Error).message })
    return NextResponse.json({ error: 'Falha ao processar' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}

async function handleOrderNotification(orderId: string): Promise<void> {
  const order = await getOrder(orderId)
  const paid = isOrderPaid(order)

  // Busca o registro de pagamento pendente pelo ID do pedido PagBank
  const pagamento = await getPagamentoByTransacao(orderId)
  if (!pagamento) {
    log.warn('webhook_pagamento_nao_encontrado', { orderId })
    return
  }

  if (!paid) {
    const chargeStatus = order.charges[0]?.status
    if (chargeStatus === 'DECLINED' || chargeStatus === 'CANCELLED') {
      await updatePagamentoStatus(orderId, 'falhou')
      log.info('pagamento_falhou', { orderId, chargeStatus })
    }
    return
  }

  // Já processado (idempotência)
  if (pagamento.status === 'aprovado') {
    log.info('webhook_already_processed', { orderId })
    return
  }

  await updatePagamentoStatus(orderId, 'aprovado')

  const presente = await getPresenteById(pagamento.presente_id)
  if (!presente) {
    log.error('webhook_presente_nao_encontrado', { presenteId: pagamento.presente_id })
    return
  }

  if (pagamento.tipo === 'addon_jogo') {
    // Add-on Jogo: só liga a flag, não reativa o presente
    await updatePresente(pagamento.presente_id, { addon_jogo: true })
    log.info('addon_jogo_ativado', { presenteId: pagamento.presente_id })
    // TODO (Phase 7): enviar e-mail de confirmação add-on
    return
  }

  // Pagamento do plano principal
  const planoTipo = (presente.plano_tipo ?? 1) as 1 | 2 | 3
  const { codigoProtecao, linkHash, expiraEm } = await activatePresente(
    pagamento.presente_id,
    planoTipo
  )

  log.info('presente_ativado', {
    presenteId: pagamento.presente_id,
    planoTipo,
    expiraEm: expiraEm.toISOString(),
    linkHash,
  })

  // Registrar o evento de ativação em analytics_events (reutiliza tabela existente)
  await supabaseAdmin()
    .from('analytics_events')
    .insert({
      project_id: pagamento.presente_id, // FK semântica — mesmo UUID
      event: 'open',
      properties: { tipo: 'ativacao', plano_tipo: planoTipo, codigo: codigoProtecao },
    })

  // Buscar e-mail do criador para E1
  const { data: profile } = await supabaseAdmin()
    .from('profiles')
    .select('email')
    .eq('id', presente.usuario_id)
    .single()

  if (profile?.email) {
    const nomePlano = ({ 1: 'Essencial', 2: 'Universo', 3: 'Amor Eterno' } as const)[planoTipo]
    await sendE1ConfirmacaoPagamento({
      criadorEmail: profile.email,
      nomeDestinatario: presente.nome_destinatario,
      linkHash,
      codigoProtecao,
      planoNome: nomePlano,
    }).catch((err) => log.error('e1_send_failed', { err: (err as Error).message }))
  }
}
