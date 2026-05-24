import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const APP_VERSION = process.env.npm_package_version ?? '1.1.0-rc.1'

export async function GET(_req: NextRequest) {
  let dbStatus: 'ok' | 'error' = 'ok'
  let dbLatencyMs = 0

  try {
    const t0 = Date.now()
    const { error } = await supabaseAdmin()
      .from('profiles')
      .select('id')
      .limit(1)
      .maybeSingle()
    dbLatencyMs = Date.now() - t0
    if (error) dbStatus = 'error'
  } catch {
    dbStatus = 'error'
  }

  const status = dbStatus === 'ok' ? 'healthy' : 'degraded'

  return NextResponse.json(
    {
      status,
      version: APP_VERSION,
      timestamp: new Date().toISOString(),
      checks: {
        db: { status: dbStatus, latency_ms: dbLatencyMs },
      },
      uptime_s: Math.floor(process.uptime()),
    },
    {
      status: status === 'healthy' ? 200 : 503,
      headers: { 'Cache-Control': 'no-store' },
    },
  )
}
