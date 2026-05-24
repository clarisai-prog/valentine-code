'use client'

import { useState, useCallback } from 'react'
import TelaDesbloqueio from './TelaDesbloqueio'
import TemplateRouter from './templateRouter'
import { normalizarParaContexto } from './templates/context'
import type { PresenteContext, TemplateCallbacks } from './templates/context'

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

interface UnlockData {
  presente: Record<string, unknown>
  fotos: Array<Record<string, unknown>>
  playlist: Record<string, unknown> | null
  linha_tempo: Array<Record<string, unknown>>
  conquistas: Array<Record<string, unknown>>
  proposta: Record<string, unknown> | null
  respostas_pergunta: { resposta: string | null } | null
}

export default function TelaDesbloqueioPage({ linkHash, teaser }: Props) {
  const [ctx, setCtx] = useState<PresenteContext | null>(null)

  const handleUnlock = useCallback((data: unknown) => {
    const unlock = data as UnlockData
    setCtx(normalizarParaContexto({
      presente: unlock.presente as any,
      fotos: unlock.fotos as any,
      playlist: unlock.playlist as any,
      linha_tempo: unlock.linha_tempo as any,
      conquistas: unlock.conquistas as any,
      proposta: unlock.proposta as any,
      respostas_pergunta: unlock.respostas_pergunta ?? null,
    }))
  }, [])

  const callbacks: TemplateCallbacks = {
    onAcceitar: async () => {
      await fetch('/api/acceptance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: linkHash, answer: 'yes' }),
      })
    },
    onRecusar: async () => {
      await fetch('/api/acceptance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: linkHash, answer: 'no' }),
      })
    },
    onResponderPergunta: async (resposta: string) => {
      await fetch('/api/respostas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presente_id: teaser.id,
          formato: 'sim_nao',
          resposta,
        }),
      })
    },
  }

  if (ctx) {
    return <TemplateRouter ctx={ctx} callbacks={callbacks} />
  }

  const config = (teaser.config_universo as { universo_principal?: string }) ?? {}
  const universoId = config.universo_principal ?? null

  return (
    <TelaDesbloqueio
      linkHash={linkHash}
      nomeDestinatario={teaser.nome_destinatario}
      universoId={universoId}
      onUnlock={handleUnlock}
    />
  )
}
