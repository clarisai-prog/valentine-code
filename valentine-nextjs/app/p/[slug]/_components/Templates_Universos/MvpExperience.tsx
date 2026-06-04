'use client'

import type { PresenteContext, TemplateCallbacks } from '../../../../../lib/presente/context'
import TelaAbertura from './TelaAbertura'
import TelaCarta from './TelaCarta'
import TelaGaleria from './TelaGaleria'
import TelaPlaylist from './TelaPlaylist'
import TelaLinhaTempo from './TelaLinhaTempo'
import TelaContador from './TelaContador'
import TelaCeuEstelar from './TelaCeuEstelar'
import TelaDestino from './TelaDestino'
import TelaJogo from './TelaJogo'
import TelaFim from './TelaFim'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

export default function MvpExperience({ ctx, callbacks }: Props) {
  return (
    <div className="relative">
      <TelaAbertura ctx={ctx} />
      <TelaCarta ctx={ctx} />
      <TelaGaleria ctx={ctx} />
      <TelaPlaylist ctx={ctx} />
      <TelaLinhaTempo ctx={ctx} />
      <TelaContador ctx={ctx} />
      <TelaCeuEstelar ctx={ctx} />
      <TelaDestino ctx={ctx} />
      <TelaJogo ctx={ctx} />
      <TelaFim ctx={ctx} callbacks={callbacks} />
    </div>
  )
}
