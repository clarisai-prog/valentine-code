import { withApi, jsonOk } from '@/lib/apiHandler'
import { getCurrentUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { enforceRateLimit } from '@/lib/infra/rateLimit'

export const runtime = 'nodejs'

function mapUniversoToTheme(universo: string): string {
  const map: Record<string, string> = {
    romantico: 'rose', luxo: 'purple', vintage: 'sepia', cosmos: 'dark', natureza: 'garden',
  }
  return map[universo] ?? 'rose'
}

function normalizePresenteToLegacy(p: Record<string, unknown> & { config_universo?: Record<string, unknown> | null; link_hash: string; nome_criador: string; nome_destinatario: string; created_at: string; status_ativo?: boolean; usuario_id?: string | null; marco_zero_data?: string | null; metadados_casal?: Record<string, unknown> | null; carta_texto?: string | null; flip_cards_gerados?: unknown[] | null; modulos_ativos?: Record<string, unknown> | null; layout_galeria?: string | null; fotos?: Array<{ url_storage: string }>; playlist_items?: Array<{ config?: Record<string, unknown> }> }) {
  const config = p.config_universo ?? {}
  const universo = (config as Record<string, unknown>).principal as string ?? 'romantico'
  const theme = mapUniversoToTheme(universo)

  // Monta media compatível
  const photos = (p.fotos ?? []).map((f) => f.url_storage).filter(Boolean) as string[]
  const songs = (p.playlist_items ?? []).map((item) => {
    const c = item.config ?? {}
    return {
      title: (c as Record<string, unknown>).titulo as string ?? 'Música',
      artist: (c as Record<string, unknown>).artista as string | undefined,
      url: (c as Record<string, unknown>).url_original as string ?? '',
    }
  })

  return {
    id: p.id,
    slug: p.link_hash,
    sender_name: p.nome_criador,
    recipient_name: p.nome_destinatario,
    theme,
    media: { photos, songs },
    relationship_date: p.marco_zero_data,
    relationship_city: (p.metadados_casal as Record<string, string> | null)?.cidade_encontro ?? null,
    status: p.status_ativo ? 'published' : 'draft',
    owner_id: p.usuario_id ?? null,
    created_at: p.created_at,
  }
}

export const POST = withApi('projects.create', async (req, { ip }) => {
  enforceRateLimit(`projects:create:ip:${ip}`, 10, 60 * 60 * 1000)
  const user = await getCurrentUser()
  if (user) enforceRateLimit(`projects:create:user:${user.id}`, 30, 60 * 60 * 1000)

  throw errors.gone('Criação via /api/projects foi descontinuada. Use o wizard /api/wizard.')
})

export const GET = withApi('projects.read', async (req) => {
  const slug = new URL(req.url).searchParams.get('slug')
  if (!slug) throw errors.badRequest('Parâmetro slug é obrigatório')

  const db = supabaseAdmin()
  const { data, error } = await db
    .from('presentes')
    .select('*, fotos(url_storage), playlist_items(config)')
    .eq('link_hash', slug)
    .maybeSingle()

  if (error) throw error
  if (!data) throw errors.notFound('Projeto não encontrado')

  return jsonOk({ project: normalizePresenteToLegacy(data as unknown as Parameters<typeof normalizePresenteToLegacy>[0]) })
})
