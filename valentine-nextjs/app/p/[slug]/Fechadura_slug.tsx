import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase/admin'
import TelaDesbloqueioPage from '@/app/p/[slug]/_components/TelaDesbloqueio_client'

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

  if (!/^[a-z0-9]{12}$/.test(slug)) {
    return { title: 'Página não encontrada', robots: { index: false } }
  }

  const presente = await getPresenteByHash(slug)
  if (!presente) return { title: 'Página não encontrada', robots: { index: false } }

  const title = `Uma surpresa especial para ${presente.nome_destinatario}`
  return {
    title,
    description: `${presente.nome_criador} criou algo especial para você.`,
    openGraph: { title, type: 'website' },
    robots: { index: false, follow: false },
  }
}

export default async function ExperiencePage({ params }: Props) {
  const { slug } = await params

  if (!/^[a-z0-9]{12}$/.test(slug)) {
    notFound()
  }

  const presente = await getPresenteByHash(slug)
  if (!presente) notFound()

  return <TelaDesbloqueioPage linkHash={slug} teaser={presente as unknown as { nome_criador: string; nome_destinatario: string; config_universo: { universo_principal?: string } | null }} />
}
