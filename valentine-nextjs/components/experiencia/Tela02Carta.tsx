'use client'

import { useState } from 'react'
import type { ExperienciaData, ConfigUniverso } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

export default function Tela02Carta({ data, onContinuar }: Props) {
  const [aberta, setAberta] = useState(false)
  const { presente } = data

  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const dataFormatada = presente.data_especial
    ? new Date(presente.data_especial).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    : presente.marco_zero_data
      ? new Date(presente.marco_zero_data + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
      : null

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-6 text-center">
        {/* Ori com chave */}
        <div>
          <div
            className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-4xl mb-3"
            style={{ background: `${primaryColor}20`, border: `2px solid ${primaryColor}40` }}
          >
            {aberta ? '💌' : '🔒'}
          </div>
          <p className="text-white/50 text-sm">
            {aberta ? 'Uma carta foi guardada especialmente para você.' : 'Ori guardou uma carta especial para você.'}
          </p>
        </div>

        {!aberta ? (
          <button
            onClick={() => setAberta(true)}
            className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ background: primaryColor }}
          >
            Toque para abrir 💌
          </button>
        ) : (
          <div className="animate-fade-in">
            {/* Papel temático */}
            <div
              className="rounded-2xl p-6 text-left relative overflow-hidden shadow-xl"
              style={{ background: '#1a1a2e', border: `1px solid ${primaryColor}30` }}
            >
              {/* Detalhe do universo no canto */}
              <div
                className="absolute top-3 right-3 text-2xl opacity-30"
              >
                {universo?.emoji}
              </div>

              <p
                className="text-white/90 leading-[1.8] whitespace-pre-wrap"
                style={{ fontFamily: 'Georgia, serif', fontSize: '1rem' }}
              >
                {presente.carta_texto ?? ''}
              </p>

              {(presente.carta_assinatura || dataFormatada) && (
                <div className="mt-6 pt-4 border-t border-white/10">
                  {presente.carta_assinatura && (
                    <p className="text-white/60 italic" style={{ fontFamily: 'Georgia, serif' }}>
                      {presente.carta_assinatura}
                    </p>
                  )}
                  {dataFormatada && (
                    <p className="text-white/30 text-xs mt-1">{dataFormatada}</p>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={onContinuar}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02] mt-4"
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
