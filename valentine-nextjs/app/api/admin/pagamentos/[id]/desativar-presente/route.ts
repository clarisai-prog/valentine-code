import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({
  id: z.string().uuid(),
})

export const POST = withApi('admin.pagamentos.desativar', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  enforceRateLimit(`admin-deactivate-${admin.id}`, 10, 60_000)

  const db = supabaseAdmin()

  const { data: pagamento, error } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, status')
    .eq('id', id)
    .single()

  if (error || !pagamento) throw errors.notFound('Pagamento não encontrado')
  if (pagamento.status !== 'aprovado') {
    throw errors.badRequest('Apenas pagamentos aprovados podem ter o presente desativado')
  }

  const { data: presente } = await db
    .from('presentes')
    .select('id, status_ativo')
    .eq('id', pagamento.presente_id)
    .single()

  if (!presente?.status_ativo) {
    throw errors.badRequest('Presente já está inativo')
  }

  const { error: updateError } = await db
    .from('presentes')
    .update({ status_ativo: false, status_pagamento: 'desativado_admin' })
    .eq('id', pagamento.presente_id)

  if (updateError) throw updateError

  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: 'desativar_presente',
    target_table: 'presentes',
    target_id: pagamento.presente_id,
    details: { pagamento_id: id, motivo: 'Ação administrativa manual' },
  })

  log.info('admin.pagamentos.desativar', { pagamentoId: id, presenteId: pagamento.presente_id })
  return NextResponse.json({ success: true, message: 'Presente desativado' })
})
