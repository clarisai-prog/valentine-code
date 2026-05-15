import { unstable_cache } from 'next/cache'
import { supabaseAdmin } from './supabase/admin'
import { cacheTags } from './cacheTags'
import type { Database } from './db-types'

export type ProjectDoc = Database['public']['Tables']['projects']['Row'] & {
  project_sections: Database['public']['Tables']['project_sections']['Row'][]
}

async function fetchProjectBySlug(slug: string): Promise<ProjectDoc | null> {
  const result = await supabaseAdmin()
    .from('projects')
    .select('*, project_sections(*)')
    .eq('slug', slug)
    .maybeSingle()

  if (result.error) {
    // maybeSingle retorna null sem erro quando 0 rows — qualquer outro erro é real
    throw result.error
  }
  return (result.data as ProjectDoc | null) ?? null
}

// Cache por slug com tag dinâmica. `revalidateTag(cacheTags.project(slug))`
// dispara invalidação somente desse projeto, sem efeito global.
export function getProject(slug: string): Promise<ProjectDoc | null> {
  return unstable_cache(() => fetchProjectBySlug(slug), ['project', slug], {
    revalidate: 300,
    tags: [cacheTags.project(slug)],
  })()
}
