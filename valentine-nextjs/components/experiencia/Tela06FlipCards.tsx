'use client'

import { useState } from 'react'
import type { ExperienciaData, ConfigUniverso, ModulosAtivos } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

const NOME_MODULO: Record<string, string> = {
  historias: 'Cenas Secretas', gamer: 'Itens Raros',
  viagem: 'Postais do Coração', musica: 'Notas Escondidas',
  evolucao: 'Conquistas Ocultas', futebol: 'Cartões de Memória',
  pet: 'Momentos Guardados', astros: 'Constelações do Amor',
  anime: 'Episódios Bônus', motores: 'Recordes do Casal',
  agro: 'Memórias do Campo', fe: 'Graças Guardadas',
}

interface FlipCard {
  frente: string
  verso: string
}

function gerarFlipCards(presente: ExperienciaData['presente']): FlipCard[] {
  const meta = (presente.metadados_casal as Record<string, unknown>) ?? {}
  const textos = (presente.textos_abertos as Record<string, unknown>) ?? {}

  // Se Ori gerou flip cards, usa eles
  const gerados = presente.flip_cards_gerados as unknown as FlipCard[] | null
  if (Array.isArray(gerados) && gerados.length > 0) return gerados

  // Fallback: usa textos disponíveis
  const cards: FlipCard[] = [
    { frente: '✨ Como tudo começou', verso: (textos.como_conheceram as string)?.slice(0, 200) ?? 'Uma história linda...' },
  ]
  if (textos.momento_marcante) {
    cards.push({ frente: '💫 Momento marcante', verso: (textos.momento_marcante as string).slice(0, 200) })
  }
  if (textos.ama_na_pessoa) {
    cards.push({ frente: '❤️ O que eu mais amo', verso: (textos.ama_na_pessoa as string).slice(0, 200) })
  }
  if (textos.torna_diferente) {
    cards.push({ frente: '🌟 O que nos torna únicos', verso: (textos.torna_diferente as string).slice(0, 200) })
  }
  if (meta.nome_pet) {
    cards.push({ frente: `🐾 ${meta.nome_pet}`, verso: 'Parte da família desde sempre.' })
  }
  return cards
}

export default function Tela06FlipCards({ data, onContinuar }: Props) {
  const { presente } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'
  const nomeModulo = universoId ? (NOME_MODULO[universoId] ?? 'Fragmentos') : 'Fragmentos'

  const cards = gerarFlipCards(presente)
  const [virados, setVirados] = useState<Set<number>>(new Set())

  function toggleCard(i: number) {
    setVirados((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">
            {universo?.microcopys.flipCards ?? 'Flip Cards'}
          </p>
          <p className="text-lg font-semibold text-white">{nomeModulo}</p>
          <p className="text-white/30 text-xs mt-1">Toque nos cartões para revelar</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {cards.map((card, i) => {
            const isVirado = virados.has(i)
            return (
              <button
                key={i}
                onClick={() => toggleCard(i)}
                className="aspect-square rounded-2xl p-4 transition-all duration-300 text-sm font-medium text-center"
                style={{
                  background: isVirado ? `${primaryColor}20` : `${primaryColor}08`,
                  border: `1px solid ${isVirado ? primaryColor : primaryColor + '30'}`,
                  color: isVirado ? '#fff' : `${primaryColor}60`,
                  transform: isVirado ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {isVirado ? (
                  <span className="text-white/80 text-xs leading-relaxed">{card.verso}</span>
                ) : (
                  <span>{card.frente}</span>
                )}
              </button>
            )
          })}
        </div>

        {virados.size === cards.length && (
          <p className="text-center text-xs" style={{ color: primaryColor }}>
            ✨ Você revelou todos os fragmentos
          </p>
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
