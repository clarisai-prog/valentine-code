'use client'

import { useState } from 'react'
import TelaDesbloqueio from './TelaDesbloqueio'
import ExperienciaAmOri from './ExperienciaAmOri'
import type { ExperienciaData } from './types'

interface TeaserData {
  id: string
  nome_criador: string
  nome_destinatario: string
  config_universo: unknown
  status_ativo: boolean
  expira_em: string | null
}

interface Props {
  linkHash: string
  teaser: TeaserData
}

export default function TelaDesbloqueioPage({ linkHash, teaser }: Props) {
  const [experiencia, setExperiencia] = useState<ExperienciaData | null>(null)

  const config = (teaser.config_universo as { universo_principal?: string }) ?? {}
  const universoId = config.universo_principal ?? null

  if (experiencia) {
    return <ExperienciaAmOri data={experiencia} linkHash={linkHash} />
  }

  return (
    <TelaDesbloqueio
      linkHash={linkHash}
      nomeDestinatario={teaser.nome_destinatario}
      universoId={universoId}
      onUnlock={(data) => setExperiencia(data as ExperienciaData)}
    />
  )
}
