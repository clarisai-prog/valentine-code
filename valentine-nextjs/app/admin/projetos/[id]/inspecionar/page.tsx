import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { loadPresenteRaw } from '@/lib/presente/loadPresenteData'
import { normalizePresente } from '@/lib/presente/normalize'
import { AdminInspector } from './_components/AdminInspector'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export default async function InspecionarPresentePage({ params }: Props) {
  const { id } = await params

  // Auth: gated por app/admin/layout.tsx (requireAdmin → redirect)
  const raw = await loadPresenteRaw(id)
  if (!raw) notFound()

  const { report } = normalizePresente(raw)

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href={`/admin/projetos/${id}`}
          className="flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] text-sm transition-colors"
        >
          <ArrowLeft size={14} /> Voltar ao projeto
        </Link>
      </div>

      <AdminInspector report={report} raw={raw} />
    </div>
  )
}
