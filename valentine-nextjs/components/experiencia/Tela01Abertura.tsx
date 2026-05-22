'use client'

import { useEffect, useState } from 'react'
import type { ExperienciaData, MetadadosCasal, ConfigUniverso } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

export default function Tela01Abertura({ data, onContinuar }: Props) {
  const [showBtn, setShowBtn] = useState(false)
  const [showNome, setShowNome] = useState(false)
  const [showFala, setShowFala] = useState(false)

  const { presente } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const meta = (presente.metadados_casal as MetadadosCasal) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null

  const bgColor = universo?.paleta.background ?? '#0d0d0f'
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  function getFalaOri(): string {
    const hobbies = meta.hobbies ?? []
    if (meta.nome_pet) return `Até o ${meta.nome_pet} me ajudou a guardar esse segredo para você.`
    if (hobbies.includes('futebol') && meta.time_futebol) return `Mesmo o ${meta.time_futebol} vai ter que dividir sua atenção hoje.`
    if (hobbies.includes('gamer') && meta.jogo_favorito) return `Nenhum jogo vai chegar perto do que você está prestes a ver.`
    if (hobbies.includes('musica') && meta.artista_musical) return `Essa história tem uma trilha melhor que qualquer álbum do ${meta.artista_musical}.`
    return 'Bem-vindo ao universo de vocês.'
  }

  useEffect(() => {
    const t1 = setTimeout(() => setShowNome(true), 800)
    const t2 = setTimeout(() => setShowFala(true), 1600)
    const t3 = setTimeout(() => setShowBtn(true), 3000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden"
      style={{ background: bgColor }}
    >
      {/* Partículas */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full opacity-30 animate-float"
            style={{
              background: primaryColor,
              left: `${5 + i * 8}%`,
              top: `${20 + (i % 4) * 20}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${3 + (i % 3)}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center space-y-8 max-w-sm w-full">
        {/* Ori */}
        <div
          className="w-28 h-28 rounded-full mx-auto flex items-center justify-center text-5xl shadow-2xl transition-all duration-700"
          style={{
            background: `${primaryColor}20`,
            border: `2px solid ${primaryColor}50`,
            boxShadow: `0 0 40px ${primaryColor}30`,
          }}
        >
          {universo?.ori.capa ?? '✦'}
        </div>

        {/* Texto */}
        <div className="space-y-3">
          <div
            className={`transition-all duration-700 ${showNome ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <p className="text-white/50 text-sm">Alguém criou algo especial para você,</p>
            <p className="text-2xl font-bold text-white mt-1">{presente.nome_destinatario}.</p>
          </div>

          <p
            className={`text-white/50 text-sm italic leading-relaxed transition-all duration-700 ${showFala ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
          >
            &ldquo;{getFalaOri()}&rdquo;
          </p>
        </div>

        {/* CTA */}
        {showBtn && (
          <button
            onClick={onContinuar}
            className="w-full py-4 rounded-2xl font-semibold text-white text-lg transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl animate-fade-in"
            style={{ background: primaryColor, boxShadow: `0 8px 30px ${primaryColor}40` }}
          >
            Abrir meu universo ↓
          </button>
        )}
      </div>
    </section>
  )
}
