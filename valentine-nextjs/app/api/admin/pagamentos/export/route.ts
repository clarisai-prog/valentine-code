import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function toCSV(rows: Record<string, string | number | null>[]) {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      headers.map((h) => {
        const v = r[h]
        if (v == null) return ''
        const s = String(v).replace(/"/g, '""')
        return s.includes(',') || s.includes('\n') || s.includes('"') ? `"${s}"` : s
      }).join(',')
    ),
  ]
  return lines.join('\n')
}

export const GET = withApi('admin.pagamentos.export', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const since = searchParams.get('since')
  const until = searchParams.get('until')

  // Assinaturas
  let subsQuery = db
    .from('subscriptions')
    .select('id, user_id, plan_id, status, pagbank_order_id, current_period_start, current_period_end, created_at')
    .order('created_at', { ascending: false })

  if (since) subsQuery = subsQuery.gte('created_at', since)
  if (until) subsQuery = subsQuery.lte('created_at', until)

  const { data: subs } = await subsQuery

  const userIds = [...new Set((subs ?? []).map((s) => s.user_id))]
  const planIds = [...new Set((subs ?? []).map((s) => s.plan_id))]

  const [usersRes, plansRes] = await Promise.all([
    userIds.length > 0 ? db.from('profiles').select('id, email').in('id', userIds) : Promise.resolve({ data: [] }),
    planIds.length > 0 ? db.from('plans').select('id, name, price_brl').in('id', planIds) : Promise.resolve({ data: [] }),
  ])

  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u.email]))
  const planMap = new Map((plansRes.data ?? []).map((p) => [p.id, p]))

  const subsRows = (subs ?? []).map((s) => ({
    Tipo: 'Assinatura',
    ID: s.id,
    Usuario: userMap.get(s.user_id) ?? s.user_id,
    Plano: planMap.get(s.plan_id)?.name ?? s.plan_id,
    Valor: planMap.get(s.plan_id)?.price_brl ?? '',
    Status: s.status,
    'Order ID': s.pagbank_order_id ?? '',
    'Periodo inicio': s.current_period_start ? new Date(s.current_period_start).toISOString() : '',
    'Periodo fim': s.current_period_end ? new Date(s.current_period_end).toISOString() : '',
    'Criado em': new Date(s.created_at).toISOString(),
  }))

  // Pagamentos one-time
  let pagQuery = db
    .from('pagamentos_presentes')
    .select('id, presente_id, tipo, transacao_id, valor, metodo, status, created_at')
    .order('created_at', { ascending: false })

  if (since) pagQuery = pagQuery.gte('created_at', since)
  if (until) pagQuery = pagQuery.lte('created_at', until)

  const { data: pagamentos } = await pagQuery

  const presenteIds = [...new Set((pagamentos ?? []).map((p) => p.presente_id))]
  const presentesRes = presenteIds.length > 0
    ? await db.from('presentes').select('id, nome_criador, nome_destinatario, usuario_id').in('id', presenteIds)
    : { data: [] }

  const pUserIds = [...new Set((presentesRes.data ?? []).map((p) => p.usuario_id))]
  const pUsersRes = pUserIds.length > 0
    ? await db.from('profiles').select('id, email').in('id', pUserIds)
    : { data: [] }

  const pUserMap = new Map((pUsersRes.data ?? []).map((u) => [u.id, u.email]))
  const presenteMap = new Map((presentesRes.data ?? []).map((p) => [p.id, p]))

  const pagRows = (pagamentos ?? []).map((p) => {
    const presente = presenteMap.get(p.presente_id)
    return {
      Tipo: p.tipo === 'plano' ? 'Presente (plano)' : 'Add-on Jogo',
      ID: p.id,
      Usuario: presente ? pUserMap.get(presente.usuario_id) ?? presente.usuario_id : p.presente_id,
      'De -> Para': presente ? `${presente.nome_criador} -> ${presente.nome_destinatario}` : '',
      Valor: p.valor,
      Status: p.status,
      Metodo: p.metodo ?? '',
      'Transacao ID': p.transacao_id ?? '',
      'Criado em': new Date(p.created_at).toISOString(),
    }
  })

  const allRows = [...subsRows, ...pagRows].sort(
    (a, b) => new Date(b['Criado em']).getTime() - new Date(a['Criado em']).getTime()
  )

  const csv = toCSV(allRows)

  log.info('admin.pagamentos.export', { rows: allRows.length })

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="transacoes.csv"',
    },
  })
})
