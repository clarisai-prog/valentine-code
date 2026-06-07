'use client'

import type { PresenteContext, TemplateCallbacks } from '../../../../../lib/presente/context'
import TelaAbertura from './TelaAbertura'
import TelaCarta from './TelaCarta'
import TelaGaleria from './TelaGaleria'
import TelaPlaylist from './TelaPlaylist'
import TelaLinhaTempo from './TelaLinhaTempo'
import TelaContador from './TelaContador'
import TelaCeuEstelar from './TelaCeuEstelar'
import TelaConexaoCelestial from './TelaConexaoCelestial'
import TelaDestino from './TelaDestino'
import TelaFim from './TelaFim'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
  /** URL da Conexão Celestial (server-side; threaded do unlock, fora do normalize) */
  conexaoUrl?: string | null
}

export default function MvpExperience({ ctx, callbacks, conexaoUrl }: Props) {
  return (
    <div className="relative">
      <TelaAbertura ctx={ctx} />
      <TelaCarta ctx={ctx} />
      <TelaGaleria ctx={ctx} />
      <TelaPlaylist ctx={ctx} />
      <TelaLinhaTempo ctx={ctx} />
      <TelaContador ctx={ctx} />
      <TelaCeuEstelar ctx={ctx} />
      <TelaConexaoCelestial conexaoUrl={conexaoUrl} />
      <TelaDestino ctx={ctx} />
      <TelaFim ctx={ctx} callbacks={callbacks} />
    </div>
  )
}
