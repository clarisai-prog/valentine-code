'use client'

import { useState, useMemo } from 'react'
import type { ExperienciaData, ModulosAtivos, ConfigUniverso } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import OriFloating from './OriFloating'
import Tela01Abertura from './Tela01Abertura'
import Tela02Carta from './Tela02Carta'
import Tela03Contador from './Tela03Contador'
import Tela04Playlist from './Tela04Playlist'
import Tela05Galeria from './Tela05Galeria'
import Tela06FlipCards from './Tela06FlipCards'
import Tela07LinhaTempo from './Tela07LinhaTempo'
import Tela08ModoDestino from './Tela08ModoDestino'
import Tela09MapaEstrelas from './Tela09MapaEstrelas'
import Tela10Jogo from './Tela10Jogo'
import Tela11Proposta from './Tela11Proposta'
import Tela11bPergunta from './Tela11bPergunta'
import Tela12Final from './Tela12Final'

interface Props {
  data: ExperienciaData
  linkHash: string
}

type TelaId =
  | 'tela01'
  | 'tela02'
  | 'tela03'
  | 'tela04'
  | 'tela05'
  | 'tela06'
  | 'tela07'
  | 'tela08'
  | 'tela09'
  | 'tela10'
  | 'tela11'
  | 'tela11b'
  | 'tela12'

export default function ExperienciaAmOri({ data, linkHash }: Props) {
  const { presente, fotos, playlist, linha_tempo } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const telas = useMemo<TelaId[]>(() => {
    const modulos = (presente.modulos_ativos as ModulosAtivos) ?? {}
    const list: TelaId[] = ['tela01']

    if (presente.carta_texto) list.push('tela02')
    if (presente.marco_zero_data) list.push('tela03')
    if (modulos.playlist !== false && playlist) list.push('tela04')
    if (modulos.galeria !== false && fotos.filter((f) => f.tipo === 'galeria').length > 0) list.push('tela05')
    if (modulos.flip_cards) list.push('tela06')
    if (modulos.linha_do_tempo && linha_tempo.length > 0) list.push('tela07')
    if (modulos.modo_destino && presente.signo_criador && presente.signo_destinatario) list.push('tela08')
    if (modulos.mapa_estrelas && presente.marco_zero_data) list.push('tela09')
    if ((presente as Record<string, unknown>).addon_jogo) list.push('tela10')
    if (modulos.proposta && data.proposta) list.push('tela11')
    if (modulos.pergunta_personalizada?.ativa && modulos.pergunta_personalizada.pergunta) list.push('tela11b')
    list.push('tela12')

    return list
  }, [presente, playlist, fotos, linha_tempo, data.proposta])

  const [telaIdx, setTelaIdx] = useState(0)
  const telaAtual = telas[telaIdx]

  function avancar() {
    setTelaIdx((i) => Math.min(i + 1, telas.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const dots = telas.map((_, i) => ({
    active: i === telaIdx,
    past: i < telaIdx,
  }))

  return (
    <>
      {/* Dot progress bar */}
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-1.5 py-3"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)' }}
      >
        {dots.map((dot, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-300"
            style={{
              width: dot.active ? 24 : 8,
              height: 6,
              background: dot.active
                ? primaryColor
                : dot.past
                ? `${primaryColor}60`
                : 'rgba(255,255,255,0.2)',
            }}
          />
        ))}
      </div>

      {/* Telas */}
      {telaAtual === 'tela01' && (
        <Tela01Abertura data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela02' && (
        <Tela02Carta data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela03' && (
        <Tela03Contador data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela04' && (
        <Tela04Playlist data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela05' && (
        <Tela05Galeria data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela06' && (
        <Tela06FlipCards data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela07' && (
        <Tela07LinhaTempo data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela08' && (
        <Tela08ModoDestino data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela09' && (
        <Tela09MapaEstrelas data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela10' && (
        <Tela10Jogo data={data} linkHash={linkHash} onContinuar={avancar} />
      )}
      {telaAtual === 'tela11' && (
        <Tela11Proposta data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela11b' && (
        <Tela11bPergunta data={data} onContinuar={avancar} />
      )}
      {telaAtual === 'tela12' && (
        <Tela12Final data={data} linkHash={linkHash} />
      )}

      <OriFloating cor={primaryColor} />
    </>
  )
}
