import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { getClientIp } from '@/lib/http'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

// ⚠️ ROTA ÓRFÃ — nenhum componente frontend consome este endpoint.
// O teaser é buscado diretamente no Supabase pelo Server Component (app/p/[slug]/page.tsx).
// Mantida caso seja necessária para preview público ou integrações externas no futuro.

export const GET = withApi('presente:teaser', async (req: NextRequest, ctx) => {
  const ip = getClientIp(req)
  enforceRateLimit(`teaser:${ip}`, 20, 60 * 1000)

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
