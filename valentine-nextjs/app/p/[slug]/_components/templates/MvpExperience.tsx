'use client'

import type { PresenteContext, TemplateCallbacks } from '../../../../../lib/presente/context'
import Abertura from '../secoes/Abertura'
import BoasVindas from '../secoes/BoasVindas'
import Carta from '../secoes/Carta'
import Galeria from '../secoes/Galeria'
import Playlist from '../secoes/Playlist'
import LinhaTempo from '../secoes/LinhaTempo'
import Contador from '../secoes/Contador'
import CeuEstelar from '../secoes/CeuEstelar'
import ConexaoCelestial from '../secoes/ConexaoCelestial'
import Destino from '../secoes/Destino'
import Fim from '../secoes/Fim'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
  /** URL da Conexão Celestial (server-side; threaded do unlock, fora do normalize) */
  conexaoUrl?: string | null
}

export default function MvpExperience({ ctx, callbacks, conexaoUrl }: Props) {
  return (
    <div className="relative font-sans antialiased text-gray-900 bg-white selection:bg-gray-100">
      <Abertura ctx={ctx} />
      <BoasVindas ctx={ctx} />
      <Carta ctx={ctx} />
      <Galeria ctx={ctx} />
      <Playlist ctx={ctx} />
      <LinhaTempo ctx={ctx} />
      <Contador ctx={ctx} />
      <CeuEstelar ctx={ctx} />
      <ConexaoCelestial conexaoUrl={conexaoUrl} />
      <Destino ctx={ctx} />
      <Fim ctx={ctx} callbacks={callbacks} />
    </div>
  )
}
