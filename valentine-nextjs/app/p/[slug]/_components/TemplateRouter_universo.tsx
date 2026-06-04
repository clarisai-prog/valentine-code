'use client'

import type { PresenteContext, TemplateCallbacks } from '../../../../lib/presente/context'
import MvpExperience from './Templates_Universos/MvpExperience'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

export default function TemplateRouter({ ctx, callbacks }: Props) {
  // MVP: experiência genérica para todos os universos
  // V2: roteamento por universo.principal com skins específicas
  return <MvpExperience ctx={ctx} callbacks={callbacks} />
}
