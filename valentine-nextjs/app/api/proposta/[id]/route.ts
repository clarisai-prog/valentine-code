import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'

const body = z.object({
  resposta: z.enum(['sim', 'nao']),
  // link_hash prova que o destinatário tem o link do presente (sem exigir conta)
  link_hash: z.string().min(1),
})

export const PATCH = withApi<{ id: string }>('proposta.responder', async (req: NextRequest, ctx) => {
  const { id } = ctx.params

  // Rate limit: 5 tentativas por IP por 5 minutos
  await enforceRateLimitDistributed(`proposta:${ctx.ip}`, 5, 5 * 60 * 1000)

  const parsed = body.parse(await req.json())

  const db = supabaseAdmin()

  // Valida que o link_hash bate com o presente — prova que o destinatário tem o link
  const { data: presente } = await db
    .from('presentes')
    .select('id, link_hash')
    .eq('id', id)
    .maybeSingle()

  if (!presente || presente.link_hash !== parsed.link_hash) {
    throw errors.forbidden('Acesso negado')
  }

  const { data: proposta, error: errFetch } = await db
    .from('propostas')
    .select('id, presente_id, foi_respondida')
    .eq('presente_id', id)
    .single()

  if (errFetch || !proposta) throw errors.notFound('Proposta não encontrada')

  // Idempotência — não permite sobrescrever resposta já dada
  if (proposta.foi_respondida) throw errors.badRequest('Proposta já respondida')

  const { error } = await db
    .from('propostas')
    .update({ resposta: parsed.resposta, respondida_em: new Date().toISOString(), foi_respondida: true })
    .eq('presente_id', id)

  if (error) throw errors.internal()

  return jsonOk() as NextResponse
})
