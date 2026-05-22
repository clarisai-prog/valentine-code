'use client'

import type { ExperienciaData, ConfigUniverso } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import { getCompatibilidade } from '@/lib/modoDestino'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

export default function Tela08ModoDestino({ data, onContinuar }: Props) {
  const { presente } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const signoCriador = presente.signo_criador
  const signoDestinatario = presente.signo_destinatario

  if (!signoCriador || !signoDestinatario) return null

  const compat = getCompatibilidade(signoCriador, signoDestinatario)

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-8 text-center">
        <div>
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Modo Destino</p>
          <p className="text-lg font-semibold text-white">A força do nosso vínculo</p>
        </div>

        {/* Signos */}
        <div className="flex items-center justify-center gap-6">
          <div className="text-center">
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-2xl mb-2"
              style={{ background: `${primaryColor}15`, border: `1px solid ${primaryColor}30` }}
            >
              ⭐
            </div>
            <p className="text-white/60 text-xs capitalize">{presente.nome_criador}</p>
            <p className="text-white text-sm font-medium capitalize">{signoCriador}</p>
          </div>

          <div
            className="text-2xl"
            style={{ color: primaryColor }}
          >
            ✦
          </div>

          <div className="text-center">
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-2xl mb-2"
              style={{ background: `${primaryColor}15`, border: `1px solid ${primaryColor}30` }}
            >
              ✨
            </div>
            <p className="text-white/60 text-xs capitalize">{presente.nome_destinatario}</p>
            <p className="text-white text-sm font-medium capitalize">{signoDestinatario}</p>
          </div>
        </div>

        {/* Compatibilidade */}
        {compat && (
          <div
            className="rounded-2xl p-6 space-y-4"
            style={{ background: `${primaryColor}10`, border: `1px solid ${primaryColor}20` }}
          >
            <div>
              <div className="flex justify-between text-xs text-white/40 mb-2">
                <span>Compatibilidade</span>
                <span style={{ color: primaryColor }}>{compat.score}%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${compat.score}%`, background: primaryColor }}
                />
              </div>
            </div>

            <p className="text-white/70 text-sm leading-relaxed italic">
              &ldquo;{compat.frase_energia}&rdquo;
            </p>

            {compat.pontos_fortes && compat.pontos_fortes.length > 0 && (
              <div className="flex flex-wrap gap-2 justify-center">
                {compat.pontos_fortes.map((f: string) => (
                  <span
                    key={f}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ background: `${primaryColor}20`, color: primaryColor }}
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          onClick={onContinuar}
          className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
          style={{ background: primaryColor }}
        >
          Continuar ↓
        </button>
      </div>
    </section>
  )
}
