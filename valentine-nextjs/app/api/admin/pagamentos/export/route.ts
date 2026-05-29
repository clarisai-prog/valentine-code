import { withApi } from '@/lib/apiHandler'
import { requireAdmin } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { errors } from '@/lib/errors'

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
      }).join(','),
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

  if (since && isNaN(Date.parse(since))) {
    throw errors.badRequest('since inválido')
  }
  if (until && isNaN(Date.parse(until))) {
    throw errors.badRequest('until inválido')
  }

  // Pagamentos one-time (Mercado Pago)
  let pagQuery = db
    .from('pagamentos_presentes')
    .select('id, presente_id, tipo, transacao_id, valor, metodo, status, created_at')
    .order('created_at', { ascending: false })

  if (since) pagQuery = pagQuery.gte('created_at', since)
  if (until) pagQuery = pagQuery.lte('created_at', until)

  const { data: pagamentos, error: pagError } = await pagQuery
  if (pagError) throw pagError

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
      'Criado em': new Date(p.created_at).toISOString(),
    }
  })

  const csv = toCSV(pagRows)

  log.info('admin.pagamentos.export', { rows: pagRows.length })
  return new Response('﻿' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="pagamentos-one-time.csv"',
    },
  })
})
