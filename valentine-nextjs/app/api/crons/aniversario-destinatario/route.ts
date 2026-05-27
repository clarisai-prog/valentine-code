import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendE9Aniversario } from '@/lib/infra/email'
import { logger } from '@/lib/logger'
import { requireCronAuth } from '@/lib/cronAuth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const log = logger.child({ cron: 'aniversario-destinatario' })

// Roda todo dia às 08:00 UTC.
// Busca presentes cujo nasc_destinatario (MM-DD) cai em 15 dias.
// Só dispara se ultimo_aviso_aniversario_em é null ou > 350 dias atrás.
export async function GET(req: Request) {
  try {
  const unauth = requireCronAuth(req)
  if (unauth) return unauth

  const db = supabaseAdmin()
  const alvo = new Date()
  alvo.setUTCDate(alvo.getUTCDate() + 15)
  const mmdd = `${String(alvo.getUTCMonth() + 1).padStart(2, '0')}-${String(alvo.getUTCDate()).padStart(2, '0')}`

  // Presentes com nasc_destinatario = alvo e sem aviso recente
  const limite350 = new Date()
  limite350.setDate(limite350.getDate() - 350)

  const { data: presentes, error } = await db
    .from('presentes')
    .select('id, usuario_id, nome_destinatario, status_ativo, ultimo_aviso_aniversario_em')
    .eq('nasc_destinatario', mmdd)
    .or(`ultimo_aviso_aniversario_em.is.null,ultimo_aviso_aniversario_em.lt.${limite350.toISOString()}`)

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

    try {
      await sendE9Aniversario({
        criadorEmail: profile.email,
        nomeDestinatario: p.nome_destinatario,
        presenteAtivo: p.status_ativo,
        presenteId: p.id,
      })

      // Atualiza o timestamp para evitar reenvio no próximo ano
      await db
        .from('presentes')
        .update({ ultimo_aviso_aniversario_em: new Date().toISOString() })
        .eq('id', p.id)

      enviados++
    } catch (err) {
      log.error('send_failed', { presenteId: p.id, err: (err as Error).message })
    }
  }

  log.info('done', { enviados, mmdd })
  return NextResponse.json({ enviados, mmdd })
  } catch (err) {
    log.error('unhandled_error', { err: (err as Error).message })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
