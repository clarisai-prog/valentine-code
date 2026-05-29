import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { z } from 'zod'

const searchSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(25),
  q: z.string().max(200).optional(),
  role: z.enum(['user', 'admin']).optional(),
  sortBy: z.enum(['created_at', 'updated_at', 'email', 'full_name']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

export const GET = withApi('admin.users.list', async (req, { log }) => {
  await requireAdmin()

  const { searchParams } = new URL(req.url)
  const params = searchSchema.parse(Object.fromEntries(searchParams.entries()))

  const db = supabaseAdmin()
  const offset = (params.page - 1) * params.limit

  // Base query
  let query = db
    .from('profiles')
    .select('id, email, full_name, telefone, role, metadata, nasc_dia_mes, created_at, updated_at', { count: 'exact' })
    .order(params.sortBy, { ascending: params.sortOrder === 'asc' })
    .range(offset, offset + params.limit - 1)

  if (params.role) query = query.eq('role', params.role)

  const safeQ = params.q?.replace(/[(),%*\\]/g, '').trim()
  if (safeQ) {
    query = query.or(`email.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%,telefone.ilike.%${safeQ}%`)
  }

  const { data: profiles, count, error } = await query

  if (error) throw error

  // Enriquecer com dados agregados
  const userIds = (profiles ?? []).map((p) => p.id)

  const presentesRes = userIds.length > 0
    ? await db.from('presentes').select('id, usuario_id, status_ativo').in('usuario_id', userIds)
    : { data: [] }

  const presenteIds = (presentesRes.data ?? []).map((p) => p.id)
  const pagamentosRes = presenteIds.length > 0
    ? await db.from('pagamentos_presentes').select('id, presente_id, valor, status').in('presente_id', presenteIds)
    : { data: [] }

  // Contadores
  const presentesCountMap = new Map<string, number>()
  const presentesPaidCountMap = new Map<string, number>()
  const presenteIdToUserMap = new Map<string, string>()

  for (const p of presentesRes.data ?? []) {
    if (p.usuario_id) {
      presentesCountMap.set(p.usuario_id, (presentesCountMap.get(p.usuario_id) ?? 0) + 1)
      presenteIdToUserMap.set(p.id, p.usuario_id)
      if (p.status_ativo) {
        presentesPaidCountMap.set(p.usuario_id, (presentesPaidCountMap.get(p.usuario_id) ?? 0) + 1)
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

  const enriched = (profiles ?? []).map((u) => ({
    ...u,
    presentes_count: presentesCountMap.get(u.id) ?? 0,
    presentes_paid_count: presentesPaidCountMap.get(u.id) ?? 0,
    revenue: revenueMap.get(u.id) ?? 0,
  }))

  log.info('admin.users.list', { page: params.page, count: count ?? 0, q: params.q })

  return NextResponse.json({
    data: enriched,
    total: count ?? 0,
    page: params.page,
    totalPages: Math.ceil((count ?? 0) / params.limit),
  })
})
