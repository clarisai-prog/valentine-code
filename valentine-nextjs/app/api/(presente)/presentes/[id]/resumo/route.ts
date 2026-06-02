import { NextRequest } from 'next/server'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { PLANO_NOMES, PLANO_PRECOS, PLANO_LIMITE_FOTOS, PLANO_LIMITE_PLAYLIST } from '@/lib/presente/presenteConfig'

export const runtime = 'nodejs'

export const GET = withApi('presentes:resumo', async (_req: NextRequest, ctx) => {
  const user = await requireUser()
  const { id } = ctx.params as { id: string }

  const db = supabaseAdmin()

  const { data: presente, error } = await db
    .from('presentes')
    .select('id, usuario_id, nome_criador, nome_destinatario, apelido_destinatario, plano_tipo, schema_version, status_ativo, status_pagamento, expira_em, created_at, config_universo, modulos_ativos, momento_tipo, data_entrega')
    .eq('id', id)
    .single()

  if (error || !presente) throw errors.notFound('Presente não encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const planoTipo = (presente.plano_tipo ?? 1) as 1 | 2 | 3

  const [fotosResult, playlistResult, linhaResult, conquistasResult] = await Promise.all([
    db.from('fotos').select('*', { count: 'exact', head: true }).eq('presente_id', id),
    db.from('playlist_items').select('*', { count: 'exact', head: true }).eq('presente_id', id),
    db.from('linha_tempo').select('data_marco, titulo_evento, icone, ordem').eq('presente_id', id).order('ordem'),
    db.from('conquistas').select('titulo_conquista, icone_url, is_personalizada').eq('presente_id', id),
  ])

  return jsonOk({
    // Eventos completos (não só contagem) — o editor do dashboard carrega daqui.
    linha_tempo: linhaResult.data ?? [],
    conquistas: conquistasResult.data ?? [],
    resumo: {
      id: presente.id,
      nome_criador: presente.nome_criador,
      nome_destinatario: presente.nome_destinatario,
      apelido_destinatario: presente.apelido_destinatario,
      momento_tipo: presente.momento_tipo,
      data_entrega: presente.data_entrega,
      schema_version: presente.schema_version,
      status_ativo: presente.status_ativo,
      status_pagamento: presente.status_pagamento,
      expira_em: presente.expira_em,
      plano: {
        tipo: planoTipo,
        nome: PLANO_NOMES[planoTipo],
        preco: PLANO_PRECOS[planoTipo],
        limite_fotos: PLANO_LIMITE_FOTOS[planoTipo],
        limite_playlist: PLANO_LIMITE_PLAYLIST[planoTipo],
      },
      contagens: {
        fotos: fotosResult.count ?? 0,
        playlist: playlistResult.count ?? 0,
      },
    },
  })
})
