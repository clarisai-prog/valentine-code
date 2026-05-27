import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { logger } from '@/lib/logger'
import { requireCronAuth } from '@/lib/cronAuth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const log = logger.child({ cron: 'limpar-rascunhos' })

// Roda todo domingo às 03:00 UTC.
// Remove rascunhos (status_ativo=false, sem pagamento) com mais de 30 dias.
export async function GET(req: Request) {
  try {
  const unauth = requireCronAuth(req)
  if (unauth) return unauth

  const db = supabaseAdmin()
  const limite = new Date()
  limite.setDate(limite.getDate() - 30)

  // Busca IDs de rascunhos velhos sem pagamento
  const { data: rascunhos } = await db
    .from('presentes')
    .select('id')
    .eq('status_ativo', false)
    .lt('created_at', limite.toISOString())

  const ids = (rascunhos ?? []).map((r) => r.id)
  if (ids.length === 0) {
    log.info('nada_a_limpar')
    return NextResponse.json({ deletados: 0 })
  }

  // Exclui apenas os sem pagamento (segurança extra)
  const { data: comPagamento } = await db
    .from('pagamentos_presentes')
    .select('presente_id')
    .in('presente_id', ids)
  const setComPag = new Set((comPagamento ?? []).map((p) => p.presente_id))
  const semPagamento = ids.filter((id) => !setComPag.has(id))

  if (semPagamento.length === 0) {
    log.info('todos_tem_pagamento')
    return NextResponse.json({ deletados: 0 })
  }

  const { error, count } = await db
    .from('presentes')
    .delete({ count: 'exact' })
    .in('id', semPagamento)

  if (error) {
    log.error('delete_error', { error: error.message })
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  log.info('done', { deletados: count ?? 0 })
  return NextResponse.json({ deletados: count ?? 0 })
  } catch (err) {
    log.error('unhandled_error', { err: (err as Error).message })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
