import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProject } from '@/lib/getProject'
import ExperienceContent from '@/components/ExperienceContent'
import { supabaseAdmin } from '@/lib/supabase/admin'
import TelaDesbloqueioPage from '@/components/experiencia/TelaDesbloqueioPage'

interface Props {
  params: Promise<{ slug: string }>
}

async function getPresenteByHash(hash: string) {
  const db = supabaseAdmin()
  const { data } = await db
    .from('presentes')
    .select('id, nome_criador, nome_destinatario, config_universo, status_ativo, expira_em')
    .eq('link_hash', hash)
    .single()
  return data
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params

  // Try as link_hash (12-char alphanumeric) first
  if (/^[a-z0-9]{12}$/.test(slug)) {
    const presente = await getPresenteByHash(slug)
    if (presente) {
      const title = `Uma surpresa especial para ${presente.nome_destinatario}`
      return {
        title,
        description: `${presente.nome_criador} criou algo especial para você.`,
        openGraph: { title, type: 'website' },
        robots: { index: false, follow: false },
      }
    }
  }

  // Fall back to old project slug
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

  // Try as link_hash (12-char alphanumeric)
  if (/^[a-z0-9]{12}$/.test(slug)) {
    const presente = await getPresenteByHash(slug)
    if (presente) {
      return <TelaDesbloqueioPage linkHash={slug} teaser={presente} />
    }
  }

  // Fall back to old project experience
  const project = await getProject(slug).catch(() => null)
  if (!project) notFound()
  return <ExperienceContent project={project} slug={slug} />
}
