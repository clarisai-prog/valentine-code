'use client'

import TemplateRouter from '@/app/p/[slug]/_components/templateRouter'
import type { PresenteContext } from '@/lib/presente/context'

export default function ExperienciaPreviewClient({ ctx }: { ctx: PresenteContext }) {
  const callbacks = {
    onAceitar:           async () => {},
    onRecusar:           async () => {},
    onResponderPergunta: async (_r: string) => {},
  }

  return (
    <div className="fixed inset-0 overflow-y-auto bg-black">
      <div className="fixed top-0 left-0 right-0 z-[1001] flex items-center justify-between px-4 py-2 bg-black/60 backdrop-blur-sm border-b border-white/10">
        <span className="text-white/40 text-xs font-mono">
          preview local · {ctx.criador.nome} → {ctx.destinatario.nome}
        </span>
        <span className="text-white/20 text-xs">{ctx.meta.hash}</span>
      </div>
      <div className="pt-10">
        {/* preview: placeholder da Conexão Celestial (em produção vem do unlock) */}
        <TemplateRouter ctx={ctx} callbacks={callbacks} conexaoUrl="/experiencia/ceu-placeholder.svg" />
      </div>
    </div>
  )
}
