import { unstable_cache } from 'next/cache'
import { connectDB } from './mongodb'
import { Project, IProject } from './schema'

export type ProjectDoc = IProject & { _id: any }

async function fetchProject(slug: string): Promise<ProjectDoc | null> {
  await connectDB()
  return Project.findOne({ slug }).lean() as Promise<ProjectDoc | null>
}

/**
 * Busca projeto por slug com cache de 1 hora.
 * Cache invalidado via revalidateTag(`project-${slug}`) ao atualizar.
 */
export const getProject = unstable_cache(
  fetchProject,
  ['project'],
  { revalidate: 3600, tags: ['projects'] }
)
