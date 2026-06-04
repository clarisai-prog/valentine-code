import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth/auth'
import { supabaseServer } from '@/lib/supabase/server'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { parseSkyCache } from '@/lib/astro/skyData'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface DashboardEntry {
  project: {
    id: string
    slug: string
    sender_name: string
    recipient_name: string
    theme: string
    media: unknown
    created_at: string
  }
  analytics: null
  accepted: boolean
  lovedSongsCount: number
  quizResponsesCount: number
  // Novos campos Onda A
  status_ativo: boolean
  plano_tipo: 1 | 2 | 3 | null
  expira_em: string | null
  codigo_protecao: string | null
  marco_zero_data: string | null
  cidade_encontro: string | null
  como_conheceram: string | null
  mapa_ceu_url: string | null
  data_entrega: string | null
  foto_capa: string | null
  total_fotos: number
  total_musicas: number
  pagamento_id: string | null
  addon_jogo: boolean
  addon_ceu_estelar: boolean
  addon_momento_final: boolean
}

export const GET = withApi('dashboard.read', async (_req, { log }) => {
  const user = await requireUser()
  enforceRateLimit(`dashboard:${user.id}`, 120, 5 * 60 * 1000)

  const db = await supabaseServer()

  const presentes = await db
    .from('presentes')
    .select(`
      id,
      link_hash,
      nome_criador,
      nome_destinatario,
      config_universo,
      status_ativo,
      plano_tipo,
      expira_em,
      codigo_protecao,
      marco_zero_data,
      cidade_encontro,
      como_conheceram,
      mapa_estrelas_url,
      data_entrega,
      created_at,
      addon_jogo,
      addon_ceu_estelar,
      addon_momento_final,
      fotos(url_storage),
      playlist_items(id)
    `)
    .eq('usuario_id', user.id)
    .order('created_at', { ascending: false })

  if (presentes.error) throw presentes.error
  const presenteRows = presentes.data ?? []

  if (presenteRows.length === 0) {
    return jsonOk({ data: {} as Record<string, DashboardEntry> })
  }

  const presenteIds = presenteRows.map((p) => p.id)

  const [propostas, pagamentos] = await Promise.all([
    db
      .from('propostas')
      .select('presente_id, resposta')
      .in('presente_id', presenteIds)
      .eq('resposta', 'sim'),
    db
      .from('pagamentos_presentes')
      .select('id, presente_id')
      .in('presente_id', presenteIds)
      .eq('status', 'aprovado'),
  ])

  if (propostas.error) throw propostas.error
  if (pagamentos.error) throw pagamentos.error

  const acceptedSet = new Set(propostas.data!.map((a) => a.presente_id))
  const pagamentoMap = new Map((pagamentos.data ?? []).map((p) => [p.presente_id, p.id]))

  const entries: Record<string, DashboardEntry> = {}
  for (const p of presenteRows) {
    const hash = p.link_hash ?? ''
    if (!hash) continue
    const config = (p.config_universo as Record<string, unknown>) ?? {}
    const fotos = (p.fotos as unknown as { url_storage: string }[] | null) ?? []
    const playlist = (p.playlist_items as unknown as { id: string }[] | null) ?? []

    entries[hash] = {
      project: {
        id: p.id,
        slug: hash,
        sender_name: p.nome_criador,
        recipient_name: p.nome_destinatario,
        theme: (config.principal as string) ?? 'romantico',
        media: { photos: [], songs: [] },
        created_at: p.created_at,
      },
      analytics: null,
      accepted: acceptedSet.has(p.id),
      lovedSongsCount: 0,
      quizResponsesCount: 0,
      status_ativo: p.status_ativo ?? false,
      plano_tipo: (p.plano_tipo as 1 | 2 | 3 | null) ?? null,
      expira_em: p.expira_em ?? null,
      codigo_protecao: p.codigo_protecao ?? null,
      marco_zero_data: p.marco_zero_data ?? null,
      cidade_encontro: (p as Record<string, unknown>).cidade_encontro as string | null ?? null,
      como_conheceram: (p as Record<string, unknown>).como_conheceram as string | null ?? null,
      mapa_ceu_url: parseSkyCache((p as Record<string, unknown>).mapa_estrelas_url as string | null)?.stars ?? null,
      data_entrega: (p as Record<string, unknown>).data_entrega as string | null ?? null,
      foto_capa: fotos[0]?.url_storage ?? null,
      total_fotos: fotos.length,
      total_musicas: playlist.length,
      pagamento_id: pagamentoMap.get(p.id) ?? null,
      addon_jogo: (p as Record<string, unknown>).addon_jogo as boolean ?? false,
      addon_ceu_estelar: (p as Record<string, unknown>).addon_ceu_estelar as boolean ?? false,
      addon_momento_final: (p as Record<string, unknown>).addon_momento_final as boolean ?? false,
    }
  }

  log.info('dashboard_read', { projectsCount: presenteRows.length })
  return jsonOk({ data: entries })
})
