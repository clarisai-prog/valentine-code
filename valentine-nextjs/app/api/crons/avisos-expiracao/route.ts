import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE6AvisoExpiracao } from '@/lib/email/email'
import { PLANO_PRECOS } from '@/lib/repositories/presenteRepository'
import { logger } from '@/lib/logger'
import { requireCronAuth } from '@/lib/cronAuth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const log = logger.child({ cron: 'avisos-expiracao' })

// Roda todo dia às 09:00 UTC.
// Busca presentes que expiram em exatamente 15 dias e envia E6 para o criador.
export async function GET(req: Request) {
  try {
  const unauth = requireCronAuth(req)
  if (unauth) return unauth

  const db = supabaseAdmin()
  const now = new Date()
  const alvo = new Date(now)
  alvo.setDate(alvo.getDate() + 15)

  // Janela de 24h para tolerar pequenas variações de horário do cron
  const inicioAlvo = new Date(alvo); inicioAlvo.setHours(0, 0, 0, 0)
  const fimAlvo = new Date(alvo); fimAlvo.setHours(23, 59, 59, 999)

  const { data: presentes, error } = await db
    .from('presentes')
    .select('id, usuario_id, nome_destinatario, expira_em, plano_tipo')
    .eq('status_ativo', true)
    .gte('expira_em', inicioAlvo.toISOString())
    .lte('expira_em', fimAlvo.toISOString())

  if (error) {
    log.error('query_error', { error: error.message })
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  let enviados = 0
  for (const p of presentes ?? []) {
    const { data: profile } = await db
      .from('profiles')
      .select('email')
      .eq('id', p.usuario_id)
      .single()

    if (!profile?.email) continue

    const expiraFormatado = new Date(p.expira_em!).toLocaleDateString('pt-BR')
    const planoTipo = (p.plano_tipo ?? 1) as 1 | 2 | 3

    try {
      await sendE6AvisoExpiracao({
        criadorEmail: profile.email,
        nomeDestinatario: p.nome_destinatario,
        expiraEm: expiraFormatado,
        planoPreco: PLANO_PRECOS[planoTipo],
      })
      enviados++
    } catch (err) {
      log.error('send_failed', { presenteId: p.id, err: (err as Error).message })
    }
  }

  log.info('done', { enviados, total: presentes?.length ?? 0 })
  return NextResponse.json({ enviados, total: presentes?.length ?? 0 })
  } catch (err) {
    log.error('unhandled_error', { err: (err as Error).message })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
