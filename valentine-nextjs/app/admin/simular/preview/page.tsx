import { notFound } from 'next/navigation'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import { gerarMockData } from '../_mockData'
import SimularPreviewClient from './SimularPreviewClient'

interface PageProps {
  searchParams: Promise<{ u?: string }>
}

export default async function PreviewPage({ searchParams }: PageProps) {
  const { u } = await searchParams

  if (!u || !(u in UNIVERSOS)) notFound()

  const universoId = u as UniversoId
  const universo = UNIVERSOS[universoId]
  const data = gerarMockData(universoId)

  return <SimularPreviewClient data={data} universoNome={`${universo.emoji} ${universo.nome}`} />
}
