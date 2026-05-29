import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

export const GET = withApi('admin.users.export', async (req) => {
  await requireAdmin()

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') ?? ''
  const role = searchParams.get('role') ?? ''
  const status = searchParams.get('status') ?? ''
  const hasGift = searchParams.get('hasGift') ?? ''
  const plan = searchParams.get('plan') ?? ''
  const dateFrom = searchParams.get('dateFrom') ?? ''
  const dateTo = searchParams.get('dateTo') ?? ''

  const db = supabaseAdmin()

  if (dateFrom && isNaN(Date.parse(dateFrom))) {
    throw errors.badRequest('dateFrom inválida')
  }
  if (dateTo && isNaN(Date.parse(dateTo))) {
    throw errors.badRequest('dateTo inválida')
  }

  let query = db
    .from('profiles')
    .select('id, email, full_name, telefone, role, metadata, nasc_dia_mes, created_at, updated_at')
    .order('created_at', { ascending: false })

  if (role) query = query.eq('role', role as 'user' | 'admin')
  if (dateFrom) query = query.gte('created_at', dateFrom)
  if (dateTo) query = query.lte('created_at', dateTo)

  const safeQ = q.replace(/[(),%*\\]/g, '').trim()
  if (safeQ) {
    query = query.or(`email.ilike.%${safeQ}%,full_name.ilike.%${safeQ}%,telefone.ilike.%${safeQ}%`)
  }

  const { data: profiles, error } = await query

  if (error) throw error

  // Enriquecer
  const userIds = (profiles ?? []).map((p) => p.id)

  const presentesRes = userIds.length > 0
    ? await db.from('presentes').select('id, usuario_id, status_ativo, config_universo').in('usuario_id', userIds)
    : { data: [] }

  const presenteIds = (presentesRes.data ?? []).map((p) => p.id)
  const pagamentosRes = presenteIds.length > 0
    ? await db.from('pagamentos_presentes').select('id, presente_id, valor, status').in('presente_id', presenteIds)
    : { data: [] }

  const presentesCountMap = new Map<string, number>()
  const revenueMap = new Map<string, number>()
  const presenteIdToUserMap = new Map<string, string>()
  const userPlanMap = new Map<string, string>()

  for (const p of presentesRes.data ?? []) {
    if (p.usuario_id) {
      presentesCountMap.set(p.usuario_id, (presentesCountMap.get(p.usuario_id) ?? 0) + 1)
      presenteIdToUserMap.set(p.id, p.usuario_id)
      const config = p.config_universo as Record<string, unknown> | null
      const plano = config?.plano as string | undefined
      if (plano && !userPlanMap.has(p.usuario_id)) {
        userPlanMap.set(p.usuario_id, plano)
      }
    }
  }

  for (const p of pagamentosRes.data ?? []) {
    const userId = presenteIdToUserMap.get(p.presente_id)
    if (userId && p.status === 'aprovado') {
      revenueMap.set(userId, (revenueMap.get(userId) ?? 0) + (Number(p.valor) || 0))
    }
  }

  let enriched = (profiles ?? []).map((u) => ({
    ...u,
    presentes_count: presentesCountMap.get(u.id) ?? 0,
    revenue: revenueMap.get(u.id) ?? 0,
    plan: userPlanMap.get(u.id) ?? 'none',
  }))

  // Aplicar filtros pós-query
  if (status === 'active') {
    enriched = enriched.filter((u) => u.updated_at && (Date.now() - new Date(u.updated_at).getTime()) / (1000 * 60 * 60 * 24) <= 30)
  } else if (status === 'inactive') {
    enriched = enriched.filter((u) => !u.updated_at || (Date.now() - new Date(u.updated_at).getTime()) / (1000 * 60 * 60 * 24) > 30)
  }

  if (hasGift === 'yes') {
    enriched = enriched.filter((u) => u.presentes_count > 0)
  } else if (hasGift === 'no') {
    enriched = enriched.filter((u) => u.presentes_count === 0)
  }

  if (plan && plan !== 'none') {
    enriched = enriched.filter((u) => u.plan === plan)
  }

  // Gerar CSV
  const headers = ['ID', 'Email', 'Nome', 'Telefone', 'Role', 'Presentes', 'Receita', 'Cadastro', 'Última atualização']
  const rows = enriched.map((u) => [
    u.id,
    u.email,
    u.full_name ?? '',
    u.telefone ?? '',
    u.role,
    String(u.presentes_count),
    String(u.revenue),
    u.created_at,
    u.updated_at ?? '',
  ])

  const csv = [headers, ...rows].map((r) => r.map((cell) => {
    const s = String(cell).replace(/"/g, '""')
    const needsPrefix = /^[=+\-@\t\r]/.test(s)
    return `"${needsPrefix ? "'" + s : s}"`
  }).join(',')).join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="usuarios.csv"',
    },
  })
})
