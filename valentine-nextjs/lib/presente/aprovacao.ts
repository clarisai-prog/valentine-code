import 'server-only'
import { updatePresente, type PresenteRow } from '@/lib/repositories/presenteRepository'
import type { Database } from '@/lib/db-types'

type PresenteUpdate = Database['public']['Tables']['presentes']['Update']

export interface AprovarPreviewResult {
  presenteId: string
  previewAprovadoEm: string
  jaEstavaAprovado: boolean
  /** Gate: o presente foi PUBLICADO agora (pagamento já estava pago). */
  ativadoAgora: boolean
}

/**
 * Marca o preview de um presente como aprovado (`preview_aprovado_em = now()`) e
 * aplica o lado-criador do gate de publicação.
 *
 * Gate de DUPLA CONDIÇÃO: o presente só vai ao ar quando pago E aprovado, em
 * qualquer ordem.
 *   - Se o pagamento ainda não veio: grava só a aprovação; a RPC do webhook
 *     (`processar_webhook_mp`) ativa quando o pagamento for aprovado, pois ela
 *     só ativa se `preview_aprovado_em != null`.
 *   - Se o pagamento JÁ foi confirmado (`status_pagamento = 'pago'`) e o presente
 *     ainda não está ativo: a aprovação é o último passo → publica agora.
 *
 * Idempotente: se já estava aprovado, preserva o timestamp original (mas ainda
 * pode publicar, cobrindo o caso de aprovado-antes-do-pagamento que escapou).
 * NÃO autoriza — o chamador (rota) já validou posse OU admin.
 */
export async function aprovarPreview(presente: PresenteRow): Promise<AprovarPreviewResult> {
  const jaEstavaAprovado = !!presente.preview_aprovado_em
  const previewAprovadoEm = presente.preview_aprovado_em ?? new Date().toISOString()

  const pago = presente.status_pagamento === 'pago'
  const ativadoAgora = pago && !presente.status_ativo

  if (jaEstavaAprovado && !ativadoAgora) {
    return { presenteId: presente.id, previewAprovadoEm, jaEstavaAprovado, ativadoAgora: false }
  }

  const patch: PresenteUpdate = {}
  if (!jaEstavaAprovado) patch.preview_aprovado_em = previewAprovadoEm
  if (ativadoAgora) patch.status_ativo = true
  await updatePresente(presente.id, patch)

  return { presenteId: presente.id, previewAprovadoEm, jaEstavaAprovado, ativadoAgora }
}
