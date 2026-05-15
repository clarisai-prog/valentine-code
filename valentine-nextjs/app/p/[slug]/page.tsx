import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProject } from '@/lib/getProject'
import ExperienceContent from '@/components/ExperienceContent'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProject(slug).catch(() => null)
  if (!project) return { title: 'Página não encontrada', robots: { index: false } }

  const title = `${project.sender_name} para ${project.recipient_name}`
  const description = `Uma mensagem especial de ${project.sender_name} para ${project.recipient_name}`
  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { title, description, card: 'summary' },
    robots: { index: false, follow: false },
  }
}

export default async function ExperiencePage({ params }: Props) {
  const { slug } = await params
  const project = await getProject(slug).catch(() => null)
  if (!project) notFound()
  return <ExperienceContent project={project} slug={slug} />
}
