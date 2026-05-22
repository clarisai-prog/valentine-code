import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const GET = withApi('presente:teaser', async (_req: NextRequest, ctx) => {
  const { hash } = ctx.params as { hash: string }

  const { data: presente } = await supabaseAdmin()
    .from('presentes')
    .select('nome_destinatario, config_universo, status_ativo, expira_em')
    .eq('link_hash', hash)
    .maybeSingle()

  if (!presente) throw errors.notFound('link_invalido')

  if (!presente.status_ativo) throw errors.forbidden('link_expirado')
  if (presente.expira_em && new Date(presente.expira_em) < new Date()) {
    throw errors.forbidden('link_expirado')
  }

  const config = (presente.config_universo as Record<string, unknown>) ?? {}

  return jsonOk({
    nome_destinatario: presente.nome_destinatario,
    universo: config.universo_principal ?? null,
  })
})
