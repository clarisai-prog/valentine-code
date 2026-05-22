import { NextResponse } from 'next/server'
import { withApi } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'

export const runtime = 'nodejs'

export const GET = withApi('user.export', async (_req, { log }) => {
  const user = await requireUser()
  const db = supabaseAdmin()

  // Coleta todos os dados do usuário em paralelo
  const [profile, projects, subscriptions, uploads, analytics, acceptances, quizResponses, lovedSongs] =
    await Promise.all([
      db.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      db.from('projects').select('*, project_sections(*)').eq('owner_id', user.id),
      db.from('subscriptions').select('*').eq('user_id', user.id),
      db.from('uploads').select('id, bucket, path, mime_type, size, created_at').eq('owner_id', user.id),
      db.from('analytics_events').select('*').in(
        'project_id',
        // Sub-select via JS — evita JOIN com service_role exposto
        (await db.from('projects').select('id').eq('owner_id', user.id)).data?.map((p) => p.id) ?? [],
      ),
      db.from('project_acceptances').select('*').in(
        'project_id',
        (await db.from('projects').select('id').eq('owner_id', user.id)).data?.map((p) => p.id) ?? [],
      ),
      db.from('quiz_responses').select('*').in(
        'project_id',
        (await db.from('projects').select('id').eq('owner_id', user.id)).data?.map((p) => p.id) ?? [],
      ),
      db.from('loved_songs').select('*').in(
        'project_id',
        (await db.from('projects').select('id').eq('owner_id', user.id)).data?.map((p) => p.id) ?? [],
      ),
    ])

  const payload = {
    exportedAt: new Date().toISOString(),
    exportVersion: '1.0',
    notice: 'Exportação gerada em conformidade com o Art. 20 da LGPD (Lei 13.709/2018)',
    profile: profile.data,
    projects: projects.data ?? [],
    subscriptions: (subscriptions.data ?? []).map((s) => ({
      ...s,
      // Remove ID interno de pagamento — dado sensível que não é do titular
      pagbank_charge_id: undefined,
    })),
    uploads: uploads.data ?? [],
    analytics_events: analytics.data ?? [],
    project_acceptances: acceptances.data ?? [],
    quiz_responses: quizResponses.data ?? [],
    loved_songs: lovedSongs.data ?? [],
  }

  log.info('data_export_ok', { userId: user.id })

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="espacoamori-data-export-${Date.now()}.json"`,
    },
  })
})
