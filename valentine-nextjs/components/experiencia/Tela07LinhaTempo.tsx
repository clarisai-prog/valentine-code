'use client'

import type { ExperienciaData, ConfigUniverso, LinhaTempoRow } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

const NOME_MODULO: Record<string, string> = {
  historias: 'Cenas da Nossa História', gamer: 'Fases Desbloqueadas',
  viagem: 'Mapa da Nossa Jornada', musica: 'Faixas da Nossa História',
  evolucao: 'Marcos da Evolução', futebol: 'Melhores Lances',
  pet: 'A História da Nossa Família', astros: 'Alinhamentos do Destino',
  anime: 'Arcos da Nossa História', motores: 'Trajeto do Casal',
  agro: 'Colheitas da Nossa História', fe: 'Graças Ao Longo do Caminho',
}

export default function Tela07LinhaTempo({ data, onContinuar }: Props) {
  const { presente, linha_tempo } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'
  const nomeModulo = universoId ? (NOME_MODULO[universoId] ?? 'Linha do Tempo') : 'Linha do Tempo'

  const marcos = [...linha_tempo].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))

  if (marcos.length === 0) return null

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">
            {universo?.microcopys.linhaDoTempo ?? 'Linha do Tempo'}
          </p>
          <p className="text-lg font-semibold text-white">{nomeModulo}</p>
        </div>

        <div className="relative">
          {/* Linha vertical */}
          <div
            className="absolute left-4 top-0 bottom-0 w-0.5"
            style={{ background: `${primaryColor}20` }}
          />

          <div className="space-y-6 pl-12">
            {marcos.map((marco, i) => (
              <div key={marco.id} className="relative">
                {/* Ponto na linha */}
                <div
                  className="absolute -left-8 top-1 w-3 h-3 rounded-full border-2"
                  style={{
                    background: universo?.paleta.background ?? '#0d0d0f',
                    borderColor: primaryColor,
                    boxShadow: `0 0 8px ${primaryColor}60`,
                  }}
                />

                <div
                  className="rounded-xl p-4"
                  style={{ background: `${primaryColor}08`, border: `1px solid ${primaryColor}15` }}
                >
                  <p className="text-xs font-medium mb-1" style={{ color: primaryColor }}>
                    {marco.icone ?? (i === 0 ? '🌟' : '💫')} {marco.data_marco}
                  </p>
                  <p className="text-white/80 text-sm leading-relaxed">
                    {marco.titulo_evento}
                  </p>
                  {marco.foto_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={marco.foto_url}
                      alt={marco.titulo_evento}
                      className="w-full aspect-video object-cover rounded-lg mt-3"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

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
