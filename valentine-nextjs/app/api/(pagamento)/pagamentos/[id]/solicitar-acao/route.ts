import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({
  id: z.string().uuid(),
})

const bodySchema = z.object({
  tipo: z.enum(['cancelamento', 'reembolso']),
  motivo: z.string().max(500).optional(),
})

export const POST = withApi('pagamentos.solicitar-acao', async (req, { params, log }) => {
  const user = await requireUser()
  const { id } = paramsSchema.parse(params)

  enforceRateLimit(`solicitacao-${user.id}`, 5, 60_000)

  const body = await req.json().catch(() => ({}))
  const { tipo, motivo } = bodySchema.parse(body)

  const db = supabaseAdmin()

  const { data: pagamento, error: pagamentoError } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, status')
    .eq('id', id)
    .single()

  if (pagamentoError || !pagamento) throw errors.notFound('Pagamento não encontrado')

  // Verificar se o pagamento pertence ao usuário (via presente)
  const { data: presente } = await db
    .from('presentes')
    .select('usuario_id')
    .eq('id', pagamento.presente_id)
    .single()

  if (!presente || presente.usuario_id !== user.id) {
    throw errors.forbidden('Você não tem permissão para solicitar ação neste pagamento')
  }

  // Validação de status
  if (tipo === 'cancelamento' && pagamento.status !== 'pendente') {
    throw errors.badRequest('Apenas pagamentos pendentes podem ser cancelados')
  }
  if (tipo === 'reembolso' && pagamento.status !== 'aprovado') {
    throw errors.badRequest('Apenas pagamentos aprovados podem ser reembolsados')
  }

  // Verificar se já existe solicitação pendente para este pagamento
  const { data: existente } = await db
    .from('solicitacoes_usuario')
    .select('id')
    .eq('pagamento_id', id)
    .eq('status', 'pendente')
    .maybeSingle()

  if (existente) {
    throw errors.badRequest('Já existe uma solicitação pendente para este pagamento')
  }

  const { error: insertError } = await db.from('solicitacoes_usuario').insert({
    pagamento_id: id,
    usuario_id: user.id,
    tipo,
    motivo: motivo?.trim() || null,
    status: 'pendente',
  })

  if (insertError) {
    if (insertError.code === '42P01') {
      throw errors.internal('Tabela de solicitações ainda não criada. Contate o suporte.')
    }
    throw insertError
  }

  log.info('pagamentos.solicitar-acao', { pagamentoId: id, usuarioId: user.id, tipo })
  return NextResponse.json({ success: true, message: 'Solicitação enviada' })
})
