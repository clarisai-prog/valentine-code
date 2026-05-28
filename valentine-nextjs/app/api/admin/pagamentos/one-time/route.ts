import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withApi('admin.pagamentos.one-time.list', async (req, { log }) => {
  await requireAdmin()
  const db = supabaseAdmin()

  const { searchParams } = new URL(req.url)
  const statusFilter = searchParams.get('status') ?? ''
  const tipoFilter = searchParams.get('tipo') ?? ''
  const metodoFilter = searchParams.get('metodo') ?? ''
  const page = Math.max(1, Number(searchParams.get('page') ?? 1))
  const limit = 50
  const offset = (page - 1) * limit

  let query = db
    .from('pagamentos_presentes')
    .select('id, presente_id, tipo, transacao_id, valor, metodo, status, gateway_raw, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (statusFilter) query = query.eq('status', statusFilter as 'pendente' | 'aprovado' | 'falhou')
  if (tipoFilter) query = query.eq('tipo', tipoFilter as 'plano' | 'addon_jogo')
  if (metodoFilter) query = query.eq('metodo', metodoFilter as 'mercadopago_pix' | 'mercadopago_cartao')

  const { data: pagamentos, count, error } = await query
  if (error) throw error

  const presenteIds = [...new Set((pagamentos ?? []).map((p) => p.presente_id))]

  const presentesRes = presenteIds.length > 0
    ? await db.from('presentes').select('id, nome_criador, nome_destinatario, usuario_id').in('id', presenteIds)
    : { data: [] }

  const usuarioIds = [...new Set((presentesRes.data ?? []).map((p) => p.usuario_id))]
  const usersRes = usuarioIds.length > 0
    ? await db.from('profiles').select('id, email').in('id', usuarioIds)
    : { data: [] }

  const presenteMap = new Map((presentesRes.data ?? []).map((p) => [p.id, p]))
  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u.email]))

  const rows = (pagamentos ?? []).map((p) => {
    const presente = presenteMap.get(p.presente_id)
    return {
      ...p,
      presente: presente ?? null,
      userEmail: presente ? userMap.get(presente.usuario_id) ?? null : null,
    }
  })

  // Resumo financeiro
  const { data: allPagamentos } = await db
    .from('pagamentos_presentes')
    .select('valor, status')

  const totalAprovado = (allPagamentos ?? [])
    .filter((p) => p.status === 'aprovado')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)

  const totalPendente = (allPagamentos ?? [])
    .filter((p) => p.status === 'pendente')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)

  const totalFalhou = (allPagamentos ?? [])
    .filter((p) => p.status === 'falhou')
    .reduce((acc, p) => acc + (Number(p.valor) || 0), 0)

  log.info('admin.pagamentos.one-time.list', { count, totalAprovado })
  return jsonOk({
    data: rows,
    total: count ?? 0,
    page,
    limit,
    resumo: { totalAprovado, totalPendente, totalFalhou },
  })
})
