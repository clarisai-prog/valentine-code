import { NextRequest, NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { getOrder, isOrderPaid } from '@/lib/pagamento/pagbankClient'
import { registrarUsoCupom } from '@/lib/pagamento/cupomService'
import { logger } from '@/lib/logger'
import {
  getPagamentoByTransacao,
  updatePagamentoStatus,
  activatePresente,
  getPresenteById,
  updatePresente,
} from '@/lib/presente/presenteRepository'
import { PLANO_NOMES } from '@/lib/presente/presenteConfig'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE1ConfirmacaoPagamento } from '@/lib/infra/email'
import type { Json } from '@/lib/db-types'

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

export const POST = withApi('pagbank.webhook', async (req: NextRequest) => {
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
      await handleOrderNotification(resourceId, body.id)
    } else {
      log.info('webhook_unhandled', { id: resourceId, type: body.type })
    }
  } catch (err) {
    log.error('webhook_handler_failed', { id: resourceId, err: (err as Error).message })
    return NextResponse.json({ error: 'Falha ao processar' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
})

async function isNotificationProcessed(notificationId: string): Promise<boolean> {
  const { data } = await supabaseAdmin()
    .from('processed_notifications' as any)
    .select('id')
    .eq('notification_id', notificationId)
    .maybeSingle()
  return !!data
}

async function markNotificationProcessed(notificationId: string): Promise<void> {
  await supabaseAdmin()
    .from('processed_notifications' as any)
    .upsert(
      { notification_id: notificationId, processed_at: new Date().toISOString() },
      { onConflict: 'notification_id' },
    )
}

async function handleOrderNotification(orderId: string, notificationId?: string): Promise<void> {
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

  // Idempotência atômica via tabela de notificações processadas
  if (notificationId && (await isNotificationProcessed(notificationId))) {
    log.info('webhook_already_processed', { orderId, notificationId })
    return
  }

  // Já processado — verificar via status_pagamento do presente (idempotência de domínio)
  const presenteParaCheck = await getPresenteById(pagamento.presente_id)
  if (presenteParaCheck?.status_pagamento === 'PAID') {
    log.info('webhook_already_processed_domain', { orderId })
    return
  }

  await updatePagamentoStatus(orderId, 'aprovado')

  // Marcar status_pagamento no presente para idempotência futura
  await supabaseAdmin()
    .from('presentes')
    .update({ status_pagamento: 'PAID' })
    .eq('id', pagamento.presente_id)

  const presente = await getPresenteById(pagamento.presente_id)
  if (!presente) {
    log.error('webhook_presente_nao_encontrado', { presenteId: pagamento.presente_id })
    return
  }

  if (pagamento.tipo === 'addon_jogo' && !presente.addon_jogo) {
    // Add-on Jogo: só liga a flag se ainda não estiver ativa
    await updatePresente(pagamento.presente_id, { addon_jogo: true })
    log.info('addon_jogo_ativado', { presenteId: pagamento.presente_id })
    // Marcar notificação como processada para idempotência
    if (notificationId) {
      await markNotificationProcessed(notificationId).catch(() => { /* não bloqueia */ })
    }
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

  // ── Geração automática v2 ────────────────────────────────────────────────
  const isV2 = presente.schema_version === 2
  if (isV2) {
    try {
      await gerarLinhaDoTempo(pagamento.presente_id, presente)
      log.info('linha_tempo_gerada', { presenteId: pagamento.presente_id })
    } catch (err) {
      log.error('linha_tempo_gerar_falhou', { err: (err as Error).message })
    }
    try {
      await gerarConquistas(pagamento.presente_id, presente)
      log.info('conquistas_geradas', { presenteId: pagamento.presente_id })
    } catch (err) {
      log.error('conquistas_gerar_falhou', { err: (err as Error).message })
    }
    // Se addon_momento_final, criar proposta
    if (presente.addon_momento_final && presente.momento_final_pergunta) {
      try {
        await supabaseAdmin()
          .from('propostas')
          .insert({
            presente_id: pagamento.presente_id,
            pergunta: presente.momento_final_pergunta,
            label_sim: presente.momento_final_label_sim || 'Sim',
            label_nao: presente.momento_final_label_nao || 'Não',
            msg_sucesso: '',
          })
          .select()
          .maybeSingle()
        log.info('proposta_criada', { presenteId: pagamento.presente_id })
      } catch (err) {
        log.error('proposta_criar_falhou', { err: (err as Error).message })
      }
    }

    // Atualizar modulos_ativos para refletir addons v2
    try {
      const modulosAtuais = (presente.modulos_ativos as Record<string, unknown>) ?? {}
      const modulosV2: Record<string, unknown> = { ...modulosAtuais }

      // Playlist e galeria sempre ativos se houver dados
      modulosV2.playlist = true
      modulosV2.galeria = true
      modulosV2.carta_final = { ativa: true, texto: presente.carta_final_texto ?? '', assinatura: presente.carta_final_assinatura ?? '' }
      modulosV2.linha_do_tempo = true
      modulosV2.conquistas = true

      if (presente.addon_jogo) {
        modulosV2.flip_cards = true
      }
      if (presente.addon_ceu_estelar) {
        modulosV2.mapa_estrelas = true
      }
      if (presente.addon_momento_final && presente.momento_final_pergunta) {
        modulosV2.pergunta_personalizada = {
          ativa: true,
          pergunta: presente.momento_final_pergunta,
          formato: 'sim_nao',
          opcoes: [
            { texto: presente.momento_final_label_sim || 'Sim' },
            { texto: presente.momento_final_label_nao || 'Não' },
          ],
          mensagem_pos: '',
        }
      }

      await supabaseAdmin()
        .from('presentes')
        .update({ modulos_ativos: modulosV2 as Json })
        .eq('id', pagamento.presente_id)
      log.info('modulos_ativos_v2_atualizado', { presenteId: pagamento.presente_id })
    } catch (err) {
      log.error('modulos_ativos_v2_falhou', { err: (err as Error).message })
    }
  }

  // Registrar uso do cupom, se houver
  if (pagamento.cupom_id && pagamento.valor_desconto > 0) {
    try {
      await registrarUsoCupom(
        pagamento.cupom_id,
        presente.usuario_id,
        pagamento.id,
        pagamento.valor + pagamento.valor_desconto,
        pagamento.valor_desconto,
        pagamento.valor,
      )
      log.info('cupom_uso_registrado', { cupomId: pagamento.cupom_id, pagamentoId: pagamento.id })
    } catch (err) {
      log.error('cupom_uso_registro_falhou', { err: (err as Error).message })
    }
  }

  // Buscar e-mail do criador para E1
  const { data: profile } = await supabaseAdmin()
    .from('profiles')
    .select('email')
    .eq('id', presente.usuario_id)
    .single()

  if (profile?.email) {
    const nomePlano = PLANO_NOMES[planoTipo] ?? 'Plano'
    await sendE1ConfirmacaoPagamento({
      criadorEmail: profile.email,
      nomeDestinatario: presente.nome_destinatario,
      linkHash,
      codigoProtecao,
      planoNome: nomePlano,
    }).catch((err) => log.error('e1_send_failed', { err: (err as Error).message }))
  }

  // Marcar notificação como processada para idempotência futura
  if (notificationId) {
    await markNotificationProcessed(notificationId).catch(() => { /* não bloqueia fluxo */ })
  }
}

// ── Helpers: geração automática v2 ───────────────────────────────────────────

async function gerarLinhaDoTempo(presenteId: string, presente: { marco_zero_data: string | null; nome_destinatario: string; momento_tipo: string | null; momento_subtipo: string | null }) {
  const marcos: Array<{ data_marco: string; titulo_evento: string; icone: string; ordem: number }> = []

  if (presente.marco_zero_data) {
    marcos.push({
      data_marco: presente.marco_zero_data,
      titulo_evento: 'O início de tudo',
      icone: '❤️',
      ordem: 0,
    })
  }

  if (presente.momento_tipo === 'pedido_especial' && presente.momento_subtipo === 'namoro') {
    marcos.push({
      data_marco: presente.marco_zero_data ?? new Date().toISOString().slice(0, 10),
      titulo_evento: 'Quando nos tornamos um casal',
      icone: '💑',
      ordem: 1,
    })
  }
  if (presente.momento_tipo === 'pedido_especial' && presente.momento_subtipo === 'casamento') {
    marcos.push({
      data_marco: presente.marco_zero_data ?? new Date().toISOString().slice(0, 10),
      titulo_evento: 'Nosso casamento',
      icone: '💍',
      ordem: 1,
    })
  }

  const anoAtual = new Date().getFullYear()
  marcos.push({
    data_marco: `${anoAtual}-01-01`,
    titulo_evento: `Mais um ano de ${presente.nome_destinatario || 'você'}`,
    icone: '🎂',
    ordem: 2,
  })

  if (marcos.length === 0) return
  await supabaseAdmin()
    .from('linha_tempo')
    .insert(marcos.map((m) => ({ ...m, presente_id: presenteId })))
}

async function gerarConquistas(presenteId: string, presente: { como_conheceram: string | null; momento_tipo: string | null; momento_subtipo: string | null }) {
  const conquistas: Array<{ titulo_conquista: string; is_personalizada: boolean; icone_url: string }> = []

  conquistas.push({ titulo_conquista: 'O início de tudo', is_personalizada: false, icone_url: '❤️' })

  if (presente.momento_tipo === 'pedido_especial' && (presente.momento_subtipo === 'namoro' || presente.momento_subtipo === 'casamento')) {
    conquistas.push({ titulo_conquista: 'Nosso amor oficial', is_personalizada: false, icone_url: '💍' })
  }
  if (presente.como_conheceram) {
    conquistas.push({ titulo_conquista: 'Como tudo começou', is_personalizada: false, icone_url: '🌟' })
  }

  if (conquistas.length === 0) return
  await supabaseAdmin()
    .from('conquistas')
    .insert(conquistas.map((c) => ({ ...c, presente_id: presenteId })))
}
