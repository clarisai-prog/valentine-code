import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { executarReembolsoMp, atualizarPagamentoReembolsado } from '@/lib/pagamento/adminPagamentoActions'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({
  id: z.string().uuid(),
})

export const POST = withApi('admin.pagamentos.reembolsar', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  enforceRateLimit(`admin-refund-${admin.id}`, 10, 60_000)

  const db = supabaseAdmin()

  const { data: pagamento, error } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, transacao_id, status, valor')
    .eq('id', id)
    .single()

  if (error || !pagamento) throw errors.notFound('Pagamento não encontrado')
  if (pagamento.status !== 'aprovado') {
    throw errors.badRequest('Apenas pagamentos aprovados podem ser reembolsados')
  }

  const { gatewayResponse } = await executarReembolsoMp(id, pagamento.transacao_id, pagamento.valor)

  await atualizarPagamentoReembolsado(id, pagamento.presente_id, gatewayResponse)

  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'reembolsar_pagamento',
    target_table: 'pagamentos_presentes',
    target_id: id,
    details: { transacao_id: pagamento.transacao_id, valor: pagamento.valor, gateway_response: gatewayResponse } as import('@/lib/db-types').Json,
  })

  log.info('admin.pagamentos.reembolsar', { pagamentoId: id, transacaoId: pagamento.transacao_id, valor: pagamento.valor })
  return NextResponse.json({ success: true, message: 'Reembolso executado e presente desativado' })
})
