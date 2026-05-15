import { supabaseAdmin } from './supabase/admin'
import type { Database } from './db-types'
import type { CreateProjectInput, PatchProjectInput } from './projectSchema'

export type ProjectRow = Database['public']['Tables']['projects']['Row']
export type ProjectWithSections = ProjectRow & {
  project_sections: Database['public']['Tables']['project_sections']['Row'][]
}

export async function createProject(
  slug: string,
  data: CreateProjectInput,
  ownerId: string | null,
): Promise<ProjectRow> {
  const db = supabaseAdmin()
  const insertProject = await db
    .from('projects')
    .insert([
      {
        owner_id: ownerId,
        slug,
        sender_name: data.senderName,
        recipient_name: data.recipientName,
        theme: data.theme,
        status: 'published',
        media: data.media,
        relationship_date: data.relationshipDate ?? null,
        relationship_city: data.relationshipCity ?? null,
      },
    ])
    .select('*')
    .single()

  if (insertProject.error) throw insertProject.error
  const project = insertProject.data

  if (data.sections.length > 0) {
    const rows = data.sections.map((s) => ({
      project_id: project.id,
      type: s.type,
      order: s.order,
      config: s.config,
    }))
    const insertSections = await db.from('project_sections').insert(rows)
    if (insertSections.error) {
      // Rollback manual: dropa o projeto se as seções não entraram (RLS garante CASCADE)
      await db.from('projects').delete().eq('id', project.id)
      throw insertSections.error
    }
  }

  return project
}

export async function getProjectBySlug(slug: string): Promise<ProjectWithSections | null> {
  const result = await supabaseAdmin()
    .from('projects')
    .select('*, project_sections(*)')
    .eq('slug', slug)
    .maybeSingle()
  if (result.error) throw result.error
  return (result.data as ProjectWithSections | null) ?? null
}

export async function updateProjectBySlug(
  slug: string,
  data: PatchProjectInput,
  ownerId: string,
): Promise<ProjectRow> {
  const db = supabaseAdmin()
  const payload: Partial<Database['public']['Tables']['projects']['Update']> = {}
  if (data.theme) payload.theme = data.theme
  if (data.media) payload.media = data.media
  if (data.relationshipDate !== undefined) payload.relationship_date = data.relationshipDate ?? null
  if (data.relationshipCity !== undefined) payload.relationship_city = data.relationshipCity ?? null

  const updateProject = await db
    .from('projects')
    .update(payload)
    .match({ slug, owner_id: ownerId })
    .select('*')
    .single()

  if (updateProject.error) throw updateProject.error
  const project = updateProject.data

  if (data.sections) {
    const projectId = project.id
    const del = await db.from('project_sections').delete().eq('project_id', projectId)
    if (del.error) throw del.error
    const rows = data.sections.map((s) => ({
      project_id: projectId,
      type: s.type,
      order: s.order,
      config: s.config,
    }))
    const ins = await db.from('project_sections').insert(rows)
    if (ins.error) throw ins.error
  }

  return project
}

export async function deleteProjectBySlug(slug: string, ownerId: string): Promise<void> {
  const result = await supabaseAdmin()
    .from('projects')
    .delete()
    .match({ slug, owner_id: ownerId })
    .select('id')
  if (result.error) throw result.error
  if (!result.data || result.data.length === 0) {
    // Não havia projeto pertencente a esse owner — silencioso (idempotente).
    return
  }
}

export async function listProjectsForOwner(ownerId: string) {
  const result = await supabaseAdmin()
    .from('projects')
    .select('id, slug, sender_name, recipient_name, theme, media, created_at')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false })
  if (result.error) throw result.error
  return result.data as Array<{
    id: string
    slug: string
    sender_name: string
    recipient_name: string
    theme: string
    media: { photos: string[]; songs: Array<{ title: string; artist?: string; url: string }> }
    created_at: string
  }>
}
