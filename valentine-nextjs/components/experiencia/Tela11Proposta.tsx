'use client'

import { useState } from 'react'
import type { ExperienciaData, ConfigUniverso } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

export default function Tela11Proposta({ data, onContinuar }: Props) {
  const { presente, proposta } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const [respondido, setRespondido] = useState(false)
  const [resposta, setResposta] = useState<'sim' | 'nao' | null>(null)
  const [naoPos, setNaoPos] = useState({ x: 0, y: 0 })
  const [salvando, setSalvando] = useState(false)

  if (!proposta) return null

  async function responder(r: 'sim' | 'nao') {
    setSalvando(true)
    setResposta(r)
    try {
      await fetch(`/api/proposta/${presente.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resposta: r }),
      })
    } catch { /* ignore */ } finally {
      setSalvando(false)
      setRespondido(true)
    }
  }

  function escaparNao() {
    setNaoPos({
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 200,
    })
  }

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16 overflow-hidden"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm text-center space-y-8">
        <div
          className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-4xl"
          style={{ background: `${primaryColor}20`, border: `2px solid ${primaryColor}40` }}
        >
          💍
        </div>

        {!respondido ? (
          <>
            <p className="text-xl font-bold text-white leading-relaxed">
              {proposta.pergunta}
            </p>

            <div className="relative flex flex-col gap-4 items-center">
              {/* Botão Sim */}
              <button
                onClick={() => responder('sim')}
                disabled={salvando}
                className="w-full py-5 rounded-2xl font-bold text-white text-xl transition-all hover:scale-105 active:scale-95 shadow-xl"
                style={{ background: primaryColor, boxShadow: `0 8px 30px ${primaryColor}60` }}
              >
                {proposta.label_sim}
              </button>

              {/* Botão Não — foge quando o cursor se aproxima */}
              <button
                onMouseEnter={escaparNao}
                onTouchStart={escaparNao}
                onClick={() => responder('nao')}
                disabled={salvando}
                className="py-3 px-6 rounded-2xl text-white/40 text-sm transition-all duration-200"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.1)',
                  transform: `translate(${naoPos.x}px, ${naoPos.y}px)`,
                }}
              >
                {proposta.label_nao}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div className="text-6xl">{resposta === 'sim' ? '🎉' : '🥲'}</div>
            <p className="text-xl font-bold text-white">
              {resposta === 'sim'
                ? proposta.msg_sucesso || 'Você disse sim! 💕'
                : 'Tudo bem... Ori ainda está aqui.'}
            </p>
            <button
              onClick={onContinuar}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ background: primaryColor }}
            >
              Continuar ↓
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
