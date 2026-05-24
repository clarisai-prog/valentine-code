'use client'

import dynamic from 'next/dynamic'
import type { PresenteContext, TemplateCallbacks } from './templates/context'

const TEMPLATES: Record<
  string,
  React.ComponentType<{ ctx: PresenteContext; callbacks: TemplateCallbacks }
>> = {
  romantico: dynamic(() => import('./templates/romantico'), {
    ssr: false,
    loading: () => <TemplateSkeleton />,
  }),
}

function TemplateSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-rose-300 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

export default function TemplateRouter({ ctx, callbacks }: Props) {
  const templateKey = ctx.universo.principal
  const Template = TEMPLATES[templateKey]

  if (!Template) {
    // Log de observabilidade: template escolhido não existe ainda.
    if (typeof window !== 'undefined') {
      console.warn(`[TemplateRouter] Template "${templateKey}" não encontrado. Fallback para "romantico".`)
    }
    return <TEMPLATES.romantico ctx={ctx} callbacks={callbacks} />
  }

  return <Template ctx={ctx} callbacks={callbacks} />
}
