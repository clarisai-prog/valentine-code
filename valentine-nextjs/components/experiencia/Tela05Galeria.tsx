'use client'

import { useState } from 'react'
import type { ExperienciaData, FotoRow, ConfigUniverso } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'
import { cn } from '@/lib/utils'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

const NOME_GALERIA: Record<string, string> = {
  historias: 'Cenas de Película', gamer: 'Cards de Conquista',
  viagem: 'Cartões Postais', musica: 'Capas do Nosso Álbum',
  evolucao: 'Registros da Evolução', futebol: 'Álbum de Torcida',
  pet: 'Memórias da Nossa Casa', astros: 'Cartas Celestiais',
  anime: 'Frames do Nosso Anime', motores: 'Fotos da Estrada',
  agro: 'Registros do Campo', fe: 'Memórias Abençoadas',
}

function LightboxModal({ foto, onClose }: { foto: FotoRow; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={foto.url_storage}
        alt={foto.legenda ?? ''}
        className="max-w-full max-h-full rounded-xl object-contain"
        onClick={(e) => e.stopPropagation()}
      />
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white/60 hover:text-white text-2xl"
      >
        ×
      </button>
    </div>
  )
}

export default function Tela05Galeria({ data, onContinuar }: Props) {
  const { presente, fotos } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'
  const nomeGaleria = universoId ? (NOME_GALERIA[universoId] ?? 'Galeria de Fotos') : 'Galeria de Fotos'

  const fotosGaleria = fotos.filter((f) => f.tipo === 'galeria')
  const fotosCapa = fotos.filter((f) => f.tipo === 'capa')
  const todasFotos = [...fotosCapa, ...fotosGaleria]

  const [indexAtual, setIndexAtual] = useState(0)
  const [lightbox, setLightbox] = useState<FotoRow | null>(null)
  const isStories = presente.layout_galeria === 'stories'

  if (todasFotos.length === 0) return null

  if (isStories) {
    const foto = todasFotos[indexAtual]
    const progresso = ((indexAtual + 1) / todasFotos.length) * 100
    return (
      <section className="min-h-screen relative overflow-hidden" style={{ background: '#000' }}>
        {/* Barra de progresso */}
        <div className="absolute top-0 left-0 right-0 z-10 h-1 bg-white/10">
          <div
            className="h-full bg-white transition-all duration-300"
            style={{ width: `${progresso}%` }}
          />
        </div>

        {/* Foto */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={foto.url_storage}
          alt={foto.legenda ?? ''}
          className="w-full h-screen object-cover"
        />

        {/* Legenda */}
        {foto.legenda && (
          <div className="absolute bottom-20 left-0 right-0 px-6">
            <p className="text-white/80 text-sm text-center drop-shadow-lg">{foto.legenda}</p>
          </div>
        )}

        {/* Áreas de toque */}
        <div className="absolute inset-0 flex">
          <div
            className="flex-1"
            onClick={() => setIndexAtual((i) => Math.max(0, i - 1))}
          />
          <div
            className="flex-1"
            onClick={() => {
              if (indexAtual < todasFotos.length - 1) setIndexAtual((i) => i + 1)
              else onContinuar()
            }}
          />
        </div>

        {indexAtual === todasFotos.length - 1 && (
          <button
            onClick={onContinuar}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 px-8 py-3 rounded-full font-semibold text-white"
            style={{ background: primaryColor }}
          >
            Continuar ↓
          </button>
        )}
      </section>
    )
  }

  // Layout cartões
  const fotoAtual = todasFotos[indexAtual]
  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      {lightbox && <LightboxModal foto={lightbox} onClose={() => setLightbox(null)} />}

      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">
            {universo?.microcopys.galeria ?? 'Galeria'}
          </p>
          <p className="text-lg font-semibold text-white">{nomeGaleria}</p>
        </div>

        {/* Foto principal com pilha */}
        <div className="relative">
          {todasFotos.length > 1 && (
            <div
              className="absolute inset-0 rounded-2xl scale-[0.97] translate-y-2 opacity-30"
              style={{ background: primaryColor }}
            />
          )}
          <button
            onClick={() => setLightbox(fotoAtual)}
            className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden"
            style={{ border: `2px solid ${primaryColor}30` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fotoAtual.url_storage}
              alt={fotoAtual.legenda ?? ''}
              className="w-full h-full object-cover"
            />
          </button>
          {fotoAtual.legenda && (
            <p className="text-white/50 text-sm text-center mt-2 italic">
              &ldquo;{fotoAtual.legenda}&rdquo;
            </p>
          )}
        </div>

        {/* Navegação */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIndexAtual((i) => Math.max(0, i - 1))}
            disabled={indexAtual === 0}
            className="p-2 text-white/30 hover:text-white/70 disabled:opacity-20 transition"
          >
            ←
          </button>
          <span className="text-white/30 text-sm tabular-nums">
            {indexAtual + 1} / {todasFotos.length}
          </span>
          <button
            onClick={() => setIndexAtual((i) => Math.min(todasFotos.length - 1, i + 1))}
            disabled={indexAtual === todasFotos.length - 1}
            className="p-2 text-white/30 hover:text-white/70 disabled:opacity-20 transition"
          >
            →
          </button>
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
