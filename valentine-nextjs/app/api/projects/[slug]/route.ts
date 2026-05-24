import { revalidateTag } from 'next/cache'
import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'
import { cacheTags } from '@/lib/cacheTags'
import { enforceRateLimit } from '@/lib/rateLimit'

export const runtime = 'nodejs'

interface Params { slug: string }

function mapUniversoToTheme(universo: string): string {
  const map: Record<string, string> = {
    romantico: 'rose', luxo: 'purple', vintage: 'sepia', cosmos: 'dark', natureza: 'garden',
  }
  return map[universo] ?? 'rose'
}

function normalizePresenteToLegacy(p: Record<string, unknown> & {
  config_universo?: Record<string, unknown> | null
  link_hash: string
  nome_criador: string
  nome_destinatario: string
  created_at: string
  status_ativo?: boolean
  usuario_id?: string | null
  marco_zero_data?: string | null
  metadados_casal?: Record<string, unknown> | null
  fotos?: Array<{ url_storage: string }>
  playlist_items?: Array<{ config?: Record<string, unknown> }>
}) {
  const config = p.config_universo ?? {}
  const universo = (config as Record<string, unknown>).principal as string ?? 'romantico'
  const theme = mapUniversoToTheme(universo)

  const photos = (p.fotos ?? []).map((f) => f.url_storage).filter(Boolean) as string[]
  const songs = (p.playlist_items ?? []).map((item) => {
    const c = item.config ?? {}
    return {
      title: (c as Record<string, unknown>).titulo as string ?? 'Musica',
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

export const GET = withApi<Params>('projects.show', async (_req, { params }) => {
  const db = supabaseAdmin()
  const { data, error } = await db
    .from('presentes')
    .select('*, fotos(url_storage), playlist_items(config)')
    .eq('link_hash', params.slug)
    .maybeSingle()

  if (error) throw error
  if (!data) throw errors.notFound('Projeto nao encontrado')

  return jsonOk({ project: normalizePresenteToLegacy(data as unknown as Parameters<typeof normalizePresenteToLegacy>[0]) })
})

export const PATCH = withApi<Params>('projects.update', async (req, { params, log }) => {
  const user = await requireUser()
  enforceRateLimit(`projects:patch:${user.id}`, 60, 60 * 60 * 1000)

  const db = supabaseAdmin()

  // localiza presente pelo link_hash e owner
  const { data: presente } = await db
    .from('presentes')
    .select('id, usuario_id')
    .eq('link_hash', params.slug)
    .maybeSingle()

  if (!presente) throw errors.notFound('Projeto nao encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  // parse leve — so permite theme e media (campos que o frontend legado envia)
  const body = await req.json().catch(() => ({}))
  const payload: Record<string, unknown> = {}

  if (body.theme) {
    const reverseMap: Record<string, string> = {
      rose: 'romantico', purple: 'luxo', sepia: 'vintage', dark: 'cosmos', garden: 'natureza',
    }
    const universo = reverseMap[body.theme] ?? 'romantico'
    payload.config_universo = { principal: universo }
  }
  if (body.media) payload.media = body.media // mantem como jsonb generico se existir

  if (Object.keys(payload).length === 0) {
    throw errors.badRequest('Nenhum campo valido para atualizar')
  }

  const { data: updated, error } = await db
    .from('presentes')
    .update(payload as any)
    .eq('id', presente.id)
    .select('*, fotos(url_storage), playlist_items(config)')
    .single()

  if (error || !updated) throw error ?? errors.internal('Erro ao atualizar')

  revalidateTag(cacheTags.project(params.slug))
  log.info('project_updated', { slug: params.slug })
  return jsonOk({ project: normalizePresenteToLegacy(updated as unknown as Parameters<typeof normalizePresenteToLegacy>[0]) })
})

export const DELETE = withApi<Params>('projects.delete', async (_req, { params, log }) => {
  const user = await requireUser()
  enforceRateLimit(`projects:delete:${user.id}`, 30, 60 * 60 * 1000)

  const db = supabaseAdmin()

  const { data: presente } = await db
    .from('presentes')
    .select('id, usuario_id')
    .eq('link_hash', params.slug)
    .maybeSingle()

  if (!presente) throw errors.notFound('Projeto nao encontrado')
  if (presente.usuario_id !== user.id) throw errors.forbidden()

  const result = await db.from('presentes').delete().eq('id', presente.id).select('id')
  if (result.error) throw result.error

  revalidateTag(cacheTags.project(params.slug))
  log.info('project_deleted', { slug: params.slug })
  return jsonOk()
})
