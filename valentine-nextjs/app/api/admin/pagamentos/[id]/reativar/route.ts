import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const paramsSchema = z.object({
  id: z.string().uuid(),
})

export const POST = withApi('admin.pagamentos.reativar', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id: pagamentoId } = paramsSchema.parse(params)

  const db = supabaseAdmin()

  const { data: pagamento, error } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, status')
    .eq('id', pagamentoId)
    .single()

  if (error || !pagamento) throw errors.notFound('Pagamento não encontrado')
  if (!pagamento.presente_id) throw errors.badRequest('Pagamento sem presente associado')

  const { error: presenteError } = await db
    .from('presentes')
    .update({ status_ativo: true, status_pagamento: 'pago' })
    .eq('id', pagamento.presente_id)

  if (presenteError) throw presenteError

  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'reativar_presente',
    target_table: 'presentes',
    target_id: pagamento.presente_id,
    details: { pagamento_id: pagamentoId } as import('@/lib/db-types').Json,
  })

  log.info('admin.pagamentos.reativar', { pagamentoId, presenteId: pagamento.presente_id, adminId: admin.id })

  return NextResponse.json({ success: true, message: 'Presente reativado' })
})
