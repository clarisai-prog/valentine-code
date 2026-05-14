import { connectDB } from './mongodb'
import { Project, IProject } from './schema'

export type ProjectDoc = IProject & { _id: any }

/**
 * Fetches a project by slug.
 * Single connectDB call shared between generateMetadata and page component.
 * Returns null if not found.
 */
export async function getProject(slug: string): Promise<ProjectDoc | null> {
  await connectDB()
  const project = await Project.findOne({ slug }).lean() as ProjectDoc | null
  return project
}
