import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { executarCancelamentoMp, atualizarPagamentoCancelado, executarReembolsoMp, atualizarPagamentoReembolsado } from '@/lib/pagamento/adminPagamentoActions'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({
  id: z.string().uuid(),
})

const bodySchema = z.object({
  action: z.enum(['aprovar', 'rejeitar']),
})

export const POST = withApi('admin.solicitacoes.resolver', async (req, { params, log }) => {
  const admin = await requireAdmin()
  const { id } = paramsSchema.parse(params)

  enforceRateLimit(`admin-resolve-${admin.id}`, 20, 60_000)

  const body = await req.json().catch(() => ({}))
  const { action } = bodySchema.parse(body)

  const db = supabaseAdmin()

  const { data: solicitacao, error } = await db
    .from('solicitacoes_usuario')
    .select('id, pagamento_id, tipo, status, motivo')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === '42P01') throw errors.notFound('Tabela de solicitações não existe')
    throw error
  }

  if (!solicitacao) throw errors.notFound('Solicitação não encontrada')
  if (solicitacao.status !== 'pendente') {
    throw errors.badRequest('Solicitação já foi resolvida')
  }

  if (action === 'rejeitar') {
    const { error: updateError } = await db
      .from('solicitacoes_usuario')
      .update({ status: 'rejeitado', resolved_at: new Date().toISOString(), resolved_by: admin.id })
      .eq('id', id)

    if (updateError) throw updateError

    log.info('admin.solicitacoes.rejeitar', { solicitacaoId: id })
    return NextResponse.json({ success: true, message: 'Solicitação rejeitada' })
  }

  // action === 'aprovar'
  const { data: pagamento } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, transacao_id, status, valor')
    .eq('id', solicitacao.pagamento_id)
    .single()

  if (!pagamento) throw errors.notFound('Pagamento associado não encontrado')

  if (solicitacao.tipo === 'cancelamento') {
    if (pagamento.status !== 'pendente') {
      throw errors.badRequest('Pagamento não está pendente — não pode ser cancelado')
    }
    const { gatewayResponse } = await executarCancelamentoMp(pagamento.id, pagamento.transacao_id)
    await atualizarPagamentoCancelado(pagamento.id, gatewayResponse)
  } else if (solicitacao.tipo === 'reembolso') {
    if (pagamento.status !== 'aprovado') {
      throw errors.badRequest('Pagamento não está aprovado — não pode ser reembolsado')
    }
    const { gatewayResponse } = await executarReembolsoMp(pagamento.id, pagamento.transacao_id, pagamento.valor)
    await atualizarPagamentoReembolsado(pagamento.id, pagamento.presente_id, gatewayResponse)
  }

  const { error: updateError } = await db
    .from('solicitacoes_usuario')
    .update({ status: 'aprovado', resolved_at: new Date().toISOString(), resolved_by: admin.id })
    .eq('id', id)

  if (updateError) throw updateError

  await db.from('admin_action_logs').insert({
    admin_id: admin.id,
    action: `aprovar_${solicitacao.tipo}`,
    target_table: 'solicitacoes_usuario',
    target_id: id,
    details: { pagamento_id: solicitacao.pagamento_id, motivo: solicitacao.motivo },
  })

  log.info('admin.solicitacoes.aprovar', { solicitacaoId: id, pagamentoId: solicitacao.pagamento_id, tipo: solicitacao.tipo })
  return NextResponse.json({ success: true, message: `Solicitação de ${solicitacao.tipo} aprovada e executada` })
})
