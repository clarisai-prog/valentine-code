'use client'

import type { PresenteContext, TemplateCallbacks } from '../../../../lib/presente/context'
import MvpExperience from './templates/MvpExperience'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
  conexaoUrl?: string | null
}

export default function TemplateRouter({ ctx, callbacks, conexaoUrl }: Props) {
  // MVP: experiência genérica para todos os universos
  // V2: roteamento por universo.principal com skins específicas
  return <MvpExperience ctx={ctx} callbacks={callbacks} conexaoUrl={conexaoUrl} />
}
