import { NextResponse } from 'next/server'

/**
 * Valida o header Authorization: Bearer <CRON_SECRET>.
 * Em produção o secret é obrigatório — sem ele a rota fica pública.
 * Em dev/test, aceita sem secret mas loga aviso.
 * Retorna NextResponse 401 se falhar, null se autorizado.
 */
export function requireCronAuth(req: Request): NextResponse | null {
  const secret = process.env.CRON_SECRET

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[cronAuth] CRON_SECRET não definido em produção — bloqueando rota')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.warn('[cronAuth] CRON_SECRET não definido — aceito apenas em dev')
    return null
  }

  const auth = new Headers(req.headers).get('authorization')
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return null
}
