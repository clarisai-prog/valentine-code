import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'

export const GET = withApi('jogo.estado', async (req: NextRequest, { ip }) => {
  enforceRateLimit(`jogo:estado:${ip}`, 60, 60 * 1000)

  const linkHash = req.nextUrl.searchParams.get('link_hash')
  if (!linkHash) throw errors.badRequest('link_hash obrigatório')

  const db = supabaseAdmin()

  const { data: presente, error } = await db
    .from('presentes')
    .select('id, progresso_jogo, metadados_casal, nome_criador, nome_destinatario')
    .eq('link_hash', linkHash)
    .single()

  if (error || !presente) throw errors.notFound('Presente não encontrado')

  const meta = (presente.metadados_casal as Record<string, string> | null) ?? {}

  // Estado-0: sem `universo` no payload — o love-game resolve o tema pela query
  // `?u=` do iframe e cai no fallback 'romantico' quando ausente (src/tema.ts).
  return jsonOk({
    progresso: presente.progresso_jogo ?? 0,
    nome_criador: presente.nome_criador,
    nome_destinatario: presente.nome_destinatario,
    personalizacao: {
      jogo_favorito: meta.jogo_favorito,
    },
  })
})
