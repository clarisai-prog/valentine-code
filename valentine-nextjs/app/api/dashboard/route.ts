import { withApi, jsonOk } from '@/lib/apiHandler'
import { requireUser } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { enforceRateLimit } from '@/lib/rateLimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface DashboardEntry {
  project: {
    id: string
    slug: string
    sender_name: string
    recipient_name: string
    theme: string
    media: unknown
    created_at: string
  }
  analytics: null
  accepted: boolean
  lovedSongsCount: number
  quizResponsesCount: number
}

export const GET = withApi('dashboard.read', async (_req, { log }) => {
  const user = await requireUser()
  enforceRateLimit(`dashboard:${user.id}`, 120, 5 * 60 * 1000)

  const db = supabaseAdmin()

  const projects = await db
    .from('projects')
    .select('id, slug, sender_name, recipient_name, theme, media, created_at')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  if (projects.error) throw projects.error
  const projectRows = projects.data ?? []

  if (projectRows.length === 0) {
    return jsonOk({ data: {} as Record<string, DashboardEntry> })
  }

  const projectIds = projectRows.map((p) => p.id)

  // Roda em paralelo. Somente colunas usadas em count → reduz transferência.
  const [acceptances, lovedSongs, quizResponses] = await Promise.all([
    db.from('project_acceptances').select('project_id').in('project_id', projectIds).eq('answer', 'yes'),
    db.from('loved_songs').select('project_id').in('project_id', projectIds),
    db.from('quiz_responses').select('project_id').in('project_id', projectIds),
  ])

  if (acceptances.error) throw acceptances.error
  if (lovedSongs.error) throw lovedSongs.error
  if (quizResponses.error) throw quizResponses.error

  // O(N+M+K) com Maps em vez de filter dentro de map (O(N²) original).
  const acceptedSet = new Set(acceptances.data!.map((a) => a.project_id))
  const lovedCount = countBy(lovedSongs.data!, 'project_id')
  const quizCount = countBy(quizResponses.data!, 'project_id')

  const entries: Record<string, DashboardEntry> = {}
  for (const p of projectRows) {
    entries[p.slug] = {
      project: p,
      analytics: null,
      accepted: acceptedSet.has(p.id),
      lovedSongsCount: lovedCount.get(p.id) ?? 0,
      quizResponsesCount: quizCount.get(p.id) ?? 0,
    }
  }

  log.info('dashboard_read', { projectsCount: projectRows.length })
  return jsonOk({ data: entries })
})

function countBy<T extends Record<K, string>, K extends string>(
  rows: T[],
  field: K,
): Map<string, number> {
  const m = new Map<string, number>()
  for (const r of rows) {
    m.set(r[field], (m.get(r[field]) ?? 0) + 1)
  }
  return m
}
