import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getAuthMeta } from '@/lib/admin/authMeta'
import { enforceRateLimit } from '@/lib/helpers/rateLimit'
import { errors } from '@/lib/errors'
import { z } from 'zod'

const searchSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(25),
  q: z.string().max(200).optional(),
  role: z.enum(['user', 'admin']).optional(),
  status: z.enum(['active', 'inactive', 'banned', 'email_pending']).optional(),
  hasGift: z.enum(['yes', 'no', 'draft']).optional(),
  plan: z.enum(['essencial', 'universo', 'amor_eterno', 'none']).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  sortBy: z.enum(['created_at', 'updated_at', 'email', 'full_name', 'revenue']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export const GET = withApi('admin.users.list', async (req, { log }) => {
  const admin = await requireAdmin()
  enforceRateLimit(`admin-users-list-${admin.id}`, 60, 60_000)

  const { searchParams } = new URL(req.url)
  const params = searchSchema.parse(Object.fromEntries(searchParams.entries()))

  const db = supabaseAdmin()
  const offset = (params.page - 1) * params.limit

  // Validar datas
  if (params.dateFrom && isNaN(Date.parse(params.dateFrom))) {
    throw errors.badRequest('dateFrom inválida')
  }
  if (params.dateTo && isNaN(Date.parse(params.dateTo))) {
    throw errors.badRequest('dateTo inválida')
  }

  // Base query
  let query = db
    .from('profiles')
    .select('id, email, full_name, telefone, role, metadata, nasc_dia_mes, created_at, updated_at', { count: 'exact' })

  // Aplicar filtros
  if (params.role) query = query.eq('role', params.role)
  if (params.dateFrom) query = query.gte('created_at', params.dateFrom)
  if (params.dateTo) query = query.lte('created_at', params.dateTo)

  const safeQ = params.q?.replace(/[(),%*\\]/g, '').trim()
  if (safeQ) {
    query = query.or(`email.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%,telefone.ilike.%${safeQ}%`)
  }

  // Ordenação — Supabase não ordena por coluna computada (revenue)
  const dbSortBy = params.sortBy === 'revenue' ? 'created_at' : params.sortBy
  query = query.order(dbSortBy, { ascending: params.sortOrder === 'asc' })
  query = query.range(offset, offset + params.limit - 1)

  const { data: profiles, count, error } = await query

  if (error) throw error

  // Enriquecer com dados agregados
  const userIds = (profiles ?? []).map((p) => p.id)

  // Metadados de auth (último login + email confirmado) em paralelo
  const authMetaPromise = getAuthMeta(userIds)

  const presentesRes = userIds.length > 0
    ? await db.from('presentes').select('id, usuario_id, status_ativo, config_universo').in('usuario_id', userIds)
    : { data: [] }

  const presenteIds = (presentesRes.data ?? []).map((p) => p.id)
  const pagamentosRes = presenteIds.length > 0
    ? await db.from('pagamentos_presentes').select('id, presente_id, valor, status, tipo').in('presente_id', presenteIds)
    : { data: [] }

  // Contadores
  const presentesCountMap = new Map<string, number>()
  const presentesPaidCountMap = new Map<string, number>()
  const presenteIdToUserMap = new Map<string, string>()
  const userPlanMap = new Map<string, string>()

  for (const p of presentesRes.data ?? []) {
    if (p.usuario_id) {
      presentesCountMap.set(p.usuario_id, (presentesCountMap.get(p.usuario_id) ?? 0) + 1)
      presenteIdToUserMap.set(p.id, p.usuario_id)
      if (p.status_ativo) {
        presentesPaidCountMap.set(p.usuario_id, (presentesPaidCountMap.get(p.usuario_id) ?? 0) + 1)
      }
      // Detectar plano do config_universo
      const config = p.config_universo as Record<string, unknown> | null
      const plano = config?.plano as string | undefined
      if (plano && !userPlanMap.has(p.usuario_id)) {
        userPlanMap.set(p.usuario_id, plano)
      }
    }
  }

  const revenueMap = new Map<string, number>()
  for (const p of pagamentosRes.data ?? []) {
    const userId = presenteIdToUserMap.get(p.presente_id)
    if (userId && p.status === 'aprovado') {
      revenueMap.set(userId, (revenueMap.get(userId) ?? 0) + (Number(p.valor) || 0))
    }
  }

  const authMeta = await authMetaPromise

  let enriched = (profiles ?? []).map((u) => {
    const metadata = (u.metadata as Record<string, unknown> | null) ?? {}
    const meta = authMeta.get(u.id)
    return {
      ...u,
      presentes_count: presentesCountMap.get(u.id) ?? 0,
      presentes_paid_count: presentesPaidCountMap.get(u.id) ?? 0,
      revenue: revenueMap.get(u.id) ?? 0,
      plan: userPlanMap.get(u.id) ?? 'none',
      is_banned: !!metadata.is_banned,
      email_confirmed: !!meta?.emailConfirmedAt,
      last_sign_in_at: meta?.lastSignInAt ?? null,
    }
  })

  // Reordenar por revenue quando solicitado (coluna computada)
  if (params.sortBy === 'revenue') {
    enriched.sort((a, b) =>
      params.sortOrder === 'asc' ? a.revenue - b.revenue : b.revenue - a.revenue
    )
  }

  // Filtros pós-query (que dependem dos dados enriquecidos)
  const daysSince = (iso: string | null) =>
    iso ? (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24) : Infinity

  if (params.status === 'active') {
    enriched = enriched.filter((u) => !u.is_banned && daysSince(u.last_sign_in_at) <= 30)
  } else if (params.status === 'inactive') {
    enriched = enriched.filter((u) => !u.is_banned && daysSince(u.last_sign_in_at) > 30)
  } else if (params.status === 'banned') {
    enriched = enriched.filter((u) => u.is_banned)
  } else if (params.status === 'email_pending') {
    enriched = enriched.filter((u) => !u.email_confirmed)
  }

  if (params.hasGift === 'yes') {
    enriched = enriched.filter((u) => u.presentes_count > 0)
  } else if (params.hasGift === 'no') {
    enriched = enriched.filter((u) => u.presentes_count === 0)
  } else if (params.hasGift === 'draft') {
    enriched = enriched.filter((u) => u.presentes_count > 0 && u.presentes_paid_count === 0)
  }

  if (params.plan && params.plan !== 'none') {
    enriched = enriched.filter((u) => u.plan === params.plan)
  }

  const realTotal = enriched.length
  const total = (params.status || params.hasGift || params.plan) ? realTotal : (count ?? 0)
  const totalPages = Math.max(1, Math.ceil(total / params.limit))

  log.info('admin.users.list', { page: params.page, count: total, q: params.q })

  return NextResponse.json({
    data: enriched,
    total,
    page: Math.min(params.page, totalPages),
    totalPages,
  })
})
