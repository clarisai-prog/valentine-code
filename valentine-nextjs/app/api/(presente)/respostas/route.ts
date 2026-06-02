import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimitDistributed } from '@/lib/helpers/rateLimitRedis'

const body = z.object({
  presente_id: z.string().uuid(),
  formato: z.enum(['sim_nao', 'texto_livre', 'multipla_escolha']),
  resposta: z.string().min(1).max(1000),
})

export const POST = withApi('respostas.criar', async (req: NextRequest, ctx) => {
  // 5 respostas por IP por hora, 1 por presente por hora (pergunta única por presente)
  await enforceRateLimitDistributed(`respostas:ip:${ctx.ip}`, 5, 60 * 60 * 1000)

  const parsed = body.parse(await req.json())

  await enforceRateLimitDistributed(`respostas:presente:${parsed.presente_id}`, 1, 60 * 60 * 1000)

  const db = supabaseAdmin()

  const { data: presente, error: errFetch } = await db
    .from('presentes')
    .select('id, status_ativo')
    .eq('id', parsed.presente_id)
    .single()

  if (errFetch || !presente) throw errors.notFound('Presente não encontrado')
  if (!presente.status_ativo) throw errors.forbidden('Presente não está ativo')

  const { error } = await db.from('respostas_pergunta').insert({
    presente_id: parsed.presente_id,
    formato: parsed.formato,
    resposta: parsed.resposta,
    respondida_em: new Date().toISOString(),
  })

  if (error) throw errors.internal()

  return jsonOk() as NextResponse
})
