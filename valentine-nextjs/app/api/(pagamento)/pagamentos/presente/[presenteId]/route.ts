import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { z } from 'zod'

const paramsSchema = z.object({
  presenteId: z.string().uuid(),
})

export const GET = withApi('pagamentos.presente.list', async (req, { params, log }) => {
  const user = await requireUser()
  const { presenteId } = paramsSchema.parse(params)

  enforceRateLimit(`pagamentos-list-${user.id}`, 30, 60_000)

  const db = supabaseAdmin()

  // Verificar se o presente pertence ao usuário
  const { data: presente } = await db
    .from('presentes')
    .select('usuario_id')
    .eq('id', presenteId)
    .single()

  if (!presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) {
    throw errors.forbidden('Você não tem permissão para ver pagamentos deste presente')
  }

  const { data, error } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, tipo, transacao_id, valor, metodo, status, created_at')
    .eq('presente_id', presenteId)
    .order('created_at', { ascending: false })

  if (error) throw error

  log.info('pagamentos.presente.list', { presenteId, count: (data ?? []).length })
  return NextResponse.json({ data: data ?? [] })
})
