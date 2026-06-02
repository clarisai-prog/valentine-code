import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE7RascunhoAbandonado } from '@/lib/email/email'
import { logger } from '@/lib/logger'
import { requireCronAuth } from '@/lib/cronAuth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const log = logger.child({ cron: 'rascunhos-abandonados' })

// Roda todo dia às 10:00 UTC.
// Busca presentes criados há 24–48h, sem pagamento aprovado, e envia E7.
export async function GET(req: Request) {
  try {
  const unauth = requireCronAuth(req)
  if (unauth) return unauth

  const db = supabaseAdmin()
  const now = new Date()

  const h24 = new Date(now); h24.setHours(h24.getHours() - 24)
  const h48 = new Date(now); h48.setHours(h48.getHours() - 48)

  // Rascunhos criados entre 24h e 48h atrás que ainda não foram ativados
  const { data: rascunhos, error } = await db
    .from('presentes')
    .select('id, usuario_id, nome_destinatario, created_at')
    .eq('status_ativo', false)
    .gte('created_at', h48.toISOString())
    .lte('created_at', h24.toISOString())

  if (error) {
    log.error('query_error', { error: error.message })
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Filtra os que já têm algum pagamento (evitar re-envio se pagamento está pendente mas não aprovado ainda)
  const ids = (rascunhos ?? []).map((r) => r.id)
  const { data: pagamentos } = ids.length > 0
    ? await db.from('pagamentos_presentes').select('presente_id').in('presente_id', ids)
    : { data: [] }
  const comPagamento = new Set((pagamentos ?? []).map((p) => p.presente_id))

  let enviados = 0
  for (const r of rascunhos ?? []) {
    if (comPagamento.has(r.id)) continue

    const { data: profile } = await db
      .from('profiles')
      .select('email')
      .eq('id', r.usuario_id)
      .single()

    if (!profile?.email) continue

    try {
      await sendE7RascunhoAbandonado({
        criadorEmail: profile.email,
        nomeDestinatario: r.nome_destinatario,
        presenteId: r.id,
      })
      enviados++
    } catch (err) {
      log.error('send_failed', { presenteId: r.id, err: (err as Error).message })
    }
  }

  log.info('done', { enviados, total: rascunhos?.length ?? 0 })
  return NextResponse.json({ enviados, total: rascunhos?.length ?? 0 })
  } catch (err) {
    log.error('unhandled_error', { err: (err as Error).message })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
