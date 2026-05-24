'use client'

import Link from 'next/link'
import TemplateRouter from '@/components/experiencia/templateRouter'
import { experienciaDataToContext } from '@/components/experiencia/templates/context'
import type { ExperienciaData } from '@/components/experiencia/types'

interface Props {
  data: ExperienciaData
  universoNome: string
}

export default function SimularPreviewClient({ data, universoNome }: Props) {
  const ctx = experienciaDataToContext(data)

  const callbacks = {
    onAcceitar: async () => {},
    onRecusar: async () => {},
    onResponderPergunta: async (_resposta: string) => {},
  }

  return (
    <div className="fixed inset-0 z-[999] overflow-y-auto bg-black">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-[1001] flex items-center justify-between px-4 py-2 bg-black/70 backdrop-blur-sm border-b border-white/10">
        <span className="text-white/50 text-xs">
          Simulando: <span className="text-white font-medium">{universoNome}</span>
        </span>
        <Link
          href="/admin/simular"
          className="text-xs text-white/60 hover:text-white px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 transition"
        >
          ✕ Fechar
        </Link>
      </div>

      {/* Experience — padded top to clear the bar */}
      <div className="pt-10">
        <TemplateRouter ctx={ctx} callbacks={callbacks} />
      </div>
    </div>
  )
}
