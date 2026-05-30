import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { PresenteContext } from '@/lib/presente/context'
import type { InspectionReport } from '@/lib/presente/inspection'
import { ReviewEditor } from './ReviewEditor'
import { PreenchidoCard } from './PreenchidoCard'
import { ApproveButton } from './ApproveButton'

interface Props {
  ctx: PresenteContext
  report: InspectionReport
  presenteId: string
  jaAprovado: boolean
  statusAtivo: boolean
  aprovadoEm: string | null
}

/**
 * Tela de revisão do criador (F4). View amigável do que foi preenchido +
 * botão de aprovar (libera a publicação via gate de dupla condição).
 */
export function CreatorReview({ ctx, report, presenteId, jaAprovado, statusAtivo, aprovadoEm }: Props) {
  return (
    <div
      className="wizard-theme min-h-screen"
      style={{ backgroundColor: 'var(--wiz-bg)', color: 'var(--wiz-text)' }}
    >
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm mb-6 transition hover:opacity-80"
          style={{ color: 'var(--wiz-muted)' }}
        >
          <ArrowLeft size={14} /> Voltar ao painel
        </Link>

        <header className="mb-6">
          <h1 className="font-display font-bold text-2xl mb-1">Revise seu presente</h1>
          <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
            Confira o que você preencheu para {ctx.destinatario.nome || 'a pessoa especial'}. Quando
            estiver tudo certo, aprove para liberar a publicação.
          </p>
        </header>

        <ReviewEditor ctx={ctx} report={report} presenteId={presenteId} />

        <div className="mt-4">
          <PreenchidoCard ctx={ctx} />
        </div>

        <div className="mt-8">
          <ApproveButton
            presenteId={presenteId}
            jaAprovado={jaAprovado}
            statusAtivo={statusAtivo}
            aprovadoEm={aprovadoEm}
          />
        </div>
      </div>
    </div>
  )
}
