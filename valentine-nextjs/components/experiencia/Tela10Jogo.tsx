'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import type { ExperienciaData, ConfigUniverso } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

const JogoCanvas = dynamic(() => import('./JogoCanvas'), { ssr: false })

interface Props {
  data: ExperienciaData
  linkHash: string
  onContinuar: () => void
}

// Flip cards idênticos para todos os universos (por nível)
const FLIP_CARDS = [
  { pergunta: 'Como tudo começou', resposta: 'Talvez no início eu ainda não soubesse explicar o que estava sentindo. Mas sabia que queria mais.' },
  { pergunta: 'Uma memória impossível de esquecer', resposta: 'Esse momento virou uma daquelas lembranças que a gente guarda em silêncio, mas revive sempre.' },
  { pergunta: 'O que eu nunca consegui explicar', resposta: 'Você não é só parte da minha história. Você é o motivo de ela fazer sentido.' },
]

const FRAGMENTOS_CARTAS: Record<string, [string, string]> = {
  viagem:    ['Toda grande aventura começa com o primeiro passo...', 'Com o tempo, a jornada deixou de ser sobre lugares — e passou a ser sobre estar do seu lado.'],
  historias: ['Algumas histórias começam sem roteiro...', 'Cada cena vivida foi se tornando o capítulo favorito que eu nunca soube que precisava.'],
  gamer:     ['No início parecia só mais uma partida...', 'Com cada fase superada juntos, percebi que esse era o jogo que eu nunca queria pausar.'],
  musica:    ['Toda boa música tem um momento que te pega...', 'Com o tempo, essa melodia foi ganhando letra — e era o teu nome.'],
  evolucao:  ['Todo progresso começa com um passo fora da zona de conforto...', 'A maior evolução não foi física. Foi aprender a estar inteiro quando estou com você.'],
  futebol:   ['Todo grande time começa com dois jogadores que confiam um no outro...', 'Com o tempo, aprendi que o melhor placar é esse aqui: nós dois, sempre.'],
  pet:       ['Lar é onde a gente se sente em paz...', 'Com o tempo, esse lar foi ganhando o teu cheiro, o teu jeito — e eu nunca mais quis outro.'],
  astros:    ['Alguns encontros o universo planeja com antecedência...', 'Os astros não erram quando alinham duas pessoas que se completam assim.'],
  anime:     ['Todo protagonista tem uma história que começa pequena...', 'Com cada arco superado, fui entendendo: você é a minha personagem favorita.'],
  motores:   ['As melhores estradas não estão no mapa...', 'Com cada curva, a estrada foi ficando mais bonita — porque você estava ao meu lado.'],
  agro:      ['Toda boa colheita começa com uma semente plantada com fé...', 'Com o tempo, essa raiz foi crescendo tanto que hoje não consigo imaginar o campo sem você.'],
  fe:        ['Algumas bênçãos chegam antes de a gente entender...', 'Com o tempo, entendi que essa história foi escrita por algo maior — e eu agradeço todo dia.'],
}

type Fase = 'intro' | 'jogando' | 'recompensa' | 'completo'

export default function Tela10Jogo({ data, linkHash, onContinuar }: Props) {
  const { presente } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = (config.universo_principal as UniversoId | undefined) ?? 'historias'
  const universo = UNIVERSOS[universoId]
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const [fase, setFase] = useState<Fase>('intro')
  const [nivelAtual, setNivelAtual] = useState(0)
  const [nivelRecompensa, setNivelRecompensa] = useState(1)
  const [flipAberto, setFlipAberto] = useState<number | null>(null)
  const [progresso, setProgresso] = useState(0)

  // Fetch progresso inicial
  useEffect(() => {
    fetch(`/api/jogo/estado?link_hash=${linkHash}`)
      .then((r) => r.json())
      .then((j) => {
        if (typeof j.progresso === 'number') {
          setProgresso(j.progresso)
          setNivelAtual(j.progresso)
        }
      })
      .catch(() => {})
  }, [linkHash])

  async function salvarProgresso(nivel: number) {
    try {
      await fetch('/api/jogo/progresso', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ link_hash: linkHash, nivel }),
      })
    } catch {}
  }

  function handleNivelCompleto(nivel: number) {
    setNivelRecompensa(nivel)
    salvarProgresso(nivel)
    setProgresso((p) => Math.max(p, nivel))
    setFase('recompensa')
  }

  function handleContinuarRecompensa() {
    const proximoNivel = nivelRecompensa + 1
    if (proximoNivel > 3) {
      setFase('completo')
    } else {
      setNivelAtual(nivelRecompensa)
      setFase('jogando')
    }
  }

  const fragmentos = FRAGMENTOS_CARTAS[universoId] ?? FRAGMENTOS_CARTAS.historias
  const flipCard = FLIP_CARDS[nivelRecompensa - 1]

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-5 py-20"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-6">

        {/* INTRO */}
        {fase === 'intro' && (
          <div className="text-center space-y-6">
            <div>
              <p className="text-white/40 text-xs uppercase tracking-widest mb-2">Jogo Temático</p>
              <h2 className="text-2xl font-bold text-white mb-2">
                {universo?.nome ?? 'Nossa aventura'}
              </h2>
              <p className="text-white/50 text-sm leading-relaxed">
                3 fases. A cada fase você descobre um fragmento da nossa história — e uma carta guardada pra você.
              </p>
            </div>

            {progresso > 0 && (
              <div
                className="rounded-xl p-3 text-center"
                style={{ background: `${primaryColor}15`, border: `1px solid ${primaryColor}30` }}
              >
                <p className="text-white/50 text-xs">
                  {progresso === 3 ? 'Você completou os 3 níveis!' : `Progresso: fase ${progresso}/3`}
                </p>
              </div>
            )}

            <p className="text-white/30 text-xs">Toque na tela para pular · Alcance o portal ✦</p>

            <button
              onClick={() => setFase('jogando')}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ background: primaryColor }}
            >
              {progresso >= 3 ? 'Jogar novamente' : progresso > 0 ? `Continuar da fase ${progresso + 1}` : 'Jogar agora'}
            </button>

            {progresso >= 3 && (
              <button
                onClick={onContinuar}
                className="w-full py-3 rounded-2xl text-sm transition"
                style={{ color: primaryColor, border: `1px solid ${primaryColor}40` }}
              >
                Continuar a experiência ↓
              </button>
            )}
          </div>
        )}

        {/* JOGANDO */}
        {fase === 'jogando' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-white/40 text-xs uppercase tracking-widest">
                Fase {nivelAtual + 1} de 3
              </p>
              <div className="flex gap-1">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{
                      background: n <= progresso ? primaryColor : n === nivelAtual + 1 ? `${primaryColor}80` : 'rgba(255,255,255,0.15)',
                    }}
                  />
                ))}
              </div>
            </div>
            <JogoCanvas
              universo={universoId}
              nivelInicial={nivelAtual}
              onNivelCompleto={handleNivelCompleto}
            />
          </div>
        )}

        {/* RECOMPENSA */}
        {fase === 'recompensa' && (
          <div className="space-y-6">
            <div className="text-center">
              <p style={{ color: primaryColor }} className="text-sm font-medium mb-1">
                ✦ Fase {nivelRecompensa} concluída
              </p>
              <h3 className="text-white font-bold text-lg">
                {nivelRecompensa === 3 ? 'Todas as fases completas!' : 'Fragmento desbloqueado'}
              </h3>
            </div>

            {/* Carta fragmento */}
            <div
              className="rounded-2xl p-5 space-y-3"
              style={{ background: `${primaryColor}10`, border: `1px solid ${primaryColor}30` }}
            >
              <p className="text-white/40 text-xs uppercase tracking-widest">Fragmento da carta</p>
              <p className="text-white/70 text-sm leading-relaxed italic">
                &ldquo;{nivelRecompensa <= 2 ? fragmentos[0] : fragmentos[1]}&rdquo;
              </p>
            </div>

            {/* Flip card */}
            {flipCard && (
              <div>
                <p className="text-white/40 text-xs uppercase tracking-widest mb-2 text-center">
                  Carta guardada
                </p>
                <button
                  onClick={() => setFlipAberto(flipAberto === nivelRecompensa - 1 ? null : nivelRecompensa - 1)}
                  className="w-full rounded-2xl p-5 text-left transition-all"
                  style={{ background: `${primaryColor}15`, border: `1px solid ${primaryColor}30` }}
                >
                  {flipAberto === nivelRecompensa - 1 ? (
                    <p className="text-white/70 text-sm leading-relaxed">{flipCard.resposta}</p>
                  ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-white/60 text-sm font-medium">{flipCard.pergunta}</p>
                      <span style={{ color: primaryColor }} className="text-lg">↓</span>
                    </div>
                  )}
                </button>
              </div>
            )}

            <button
              onClick={handleContinuarRecompensa}
              className="w-full py-4 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ background: primaryColor }}
            >
              {nivelRecompensa >= 3 ? 'Ver conquista final ✦' : `Fase ${nivelRecompensa + 1} →`}
            </button>
          </div>
        )}

        {/* COMPLETO */}
        {fase === 'completo' && (
          <div className="text-center space-y-6">
            <div>
              <p className="text-5xl mb-4">✦</p>
              <h2 className="text-2xl font-bold text-white mb-2">Jornada completa</h2>
              <p className="text-white/50 text-sm leading-relaxed">
                Você desbloqueou todos os fragmentos da nossa história.
                Cada fase foi uma parte do que somos juntos.
              </p>
            </div>

            <div
              className="rounded-2xl p-5"
              style={{ background: `${primaryColor}10`, border: `1px solid ${primaryColor}30` }}
            >
              <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Nossa carta completa</p>
              <p className="text-white/70 text-sm leading-relaxed italic">
                &ldquo;{fragmentos[0]}&rdquo;
              </p>
              <div
                className="my-3 h-px"
                style={{ background: `${primaryColor}20` }}
              />
              <p className="text-white/70 text-sm leading-relaxed italic">
                &ldquo;{fragmentos[1]}&rdquo;
              </p>
            </div>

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
