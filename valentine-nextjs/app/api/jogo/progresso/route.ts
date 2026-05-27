import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { errors } from '@/lib/errors'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { enforceRateLimitDistributed } from '@/lib/infra/rateLimitRedis'
import { getClientIp } from '@/lib/http'

export const runtime = 'nodejs'

export const PATCH = withApi('jogo.progresso', async (req: NextRequest) => {
  const body = await req.json()
  const { link_hash, nivel } = body as { link_hash: string; nivel: number }

  if (!link_hash || typeof nivel !== 'number') {
    return jsonOk({ error: 'link_hash e nivel obrigatórios' }, { status: 400 })
  }
  if (nivel < 1 || nivel > 3) {
    return jsonOk({ error: 'nivel deve ser 1, 2 ou 3' }, { status: 400 })
  }

  const ip = getClientIp(req)
  await enforceRateLimitDistributed(`jogo:${ip}:${link_hash}`, 10, 60_000)

  const db = supabaseAdmin()

  const { data: presente } = await db
    .from('presentes')
    .select('id, progresso_jogo, status_ativo')
    .eq('link_hash', link_hash)
    .single()

  if (!presente) {
    throw errors.notFound('Presente não encontrado')
  }
  if (!presente.status_ativo) {
    throw errors.forbidden('Presente inativo')
  }

  // Only advance, never regress
  const progresso_atual = presente.progresso_jogo ?? 0
  if (nivel <= progresso_atual) {
    return jsonOk({ progresso: progresso_atual })
  }

  await db
    .from('presentes')
    .update({ progresso_jogo: nivel })
    .eq('id', presente.id)

  return jsonOk({ progresso: nivel })
})
