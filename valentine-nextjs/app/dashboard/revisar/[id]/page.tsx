import { notFound, redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth/auth'
import { getPresenteById } from '@/lib/repositories/presenteRepository'
import { loadPresenteRaw } from '@/lib/presente/loadPresenteData'
import { normalizePresente } from '@/lib/presente/normalize'
import { CreatorReview } from './_components/CreatorReview'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export default async function RevisarPresentePage({ params }: Props) {
  const { id } = await params

  const user = await getCurrentUser()
  if (!user) redirect('/auth')

  // Posse: só o dono revisa o próprio presente (nunca o destinatário).
  const presente = await getPresenteById(id)
  if (!presente || presente.usuario_id !== user.id) notFound()

  const raw = await loadPresenteRaw(id)
  if (!raw) notFound()

  const { ctx, report } = normalizePresente(raw)

  return (
    <CreatorReview
      ctx={ctx}
      report={report}
      presenteId={id}
      jaAprovado={!!presente.preview_aprovado_em}
      statusAtivo={!!presente.status_ativo}
      aprovadoEm={presente.preview_aprovado_em ?? null}
    />
  )
}
