'use client'

import { useEffect, useState } from 'react'
import type { ExperienciaData, ConfigUniverso, MetadadosCasal } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

type Estado = 'carregando' | 'erro' | 'pronto'

interface ImagensAstronomicas {
  starUrl: string | null
  moonUrl: string | null
}

export default function Tela09MapaEstrelas({ data, onContinuar }: Props) {
  const { presente } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const meta = (presente.metadados_casal as MetadadosCasal) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'

  const [estado, setEstado] = useState<Estado>('carregando')
  const [imagens, setImagens] = useState<ImagensAstronomicas>({ starUrl: null, moonUrl: null })

  const dataFormatada = presente.marco_zero_data
    ? new Date(presente.marco_zero_data + 'T12:00:00').toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null

  useEffect(() => {
    async function carregar() {
      try {
        const res = await fetch(`/api/mapa-estrelas?presente_id=${presente.id}`)
        const json = await res.json()
        if (!res.ok) {
          setEstado('erro')
          return
        }
        setImagens({ starUrl: json.starUrl || null, moonUrl: json.moonUrl || null })
        setEstado('pronto')
      } catch {
        setEstado('erro')
      }
    }
    carregar()
  }, [presente.id])

  const temCidade = !!meta.cidade_encontro
  const signo = presente.signo_destinatario

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-6">

        {/* Header */}
        <div className="text-center">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-2">O Céu Daquela Noite</p>
          <p className="text-white/60 text-sm italic">
            O universo estava assim quando tudo começou...
          </p>
        </div>

        {/* Loading */}
        {estado === 'carregando' && (
          <div className="space-y-3">
            <div
              className="w-full aspect-square rounded-2xl animate-pulse"
              style={{ background: `${primaryColor}15` }}
            />
            <div
              className="w-full h-48 rounded-2xl animate-pulse"
              style={{ background: `${primaryColor}10` }}
            />
            <p className="text-center text-white/30 text-sm">Consultando o céu daquela noite...</p>
          </div>
        )}

        {/* Erro — mostra estado poético em vez de mensagem de erro */}
        {estado === 'erro' && (
          <div
            className="rounded-2xl p-8 text-center space-y-4"
            style={{ background: `${primaryColor}10`, border: `1px solid ${primaryColor}20` }}
          >
            <div className="relative mx-auto w-32 h-32">
              {/* Estrelas decorativas */}
              {[...Array(14)].map((_, i) => (
                <span
                  key={i}
                  className="absolute text-white/30"
                  style={{
                    top: `${10 + Math.sin(i * 1.3) * 40 + 40}%`,
                    left: `${10 + Math.cos(i * 1.7) * 40 + 40}%`,
                    fontSize: i % 3 === 0 ? '10px' : '6px',
                  }}
                >
                  ✦
                </span>
              ))}
              <p className="absolute inset-0 flex items-center justify-center text-5xl">🌌</p>
            </div>
            <div>
              <p className="text-white/70 text-sm font-medium">O céu daquela noite</p>
              {dataFormatada && (
                <p className="text-white/40 text-xs mt-1">{dataFormatada}</p>
              )}
            </div>
            <p className="text-white/30 text-xs leading-relaxed">
              As estrelas estavam todas no lugar certo nessa data — algumas histórias só o universo conhece de cor.
            </p>
          </div>
        )}

        {/* Imagens astronômicas */}
        {estado === 'pronto' && (
          <div className="space-y-4">

            {/* Mapa das Estrelas */}
            {imagens.starUrl && (
              <div className="space-y-2">
                <p className="text-white/30 text-xs uppercase tracking-widest text-center">
                  {signo ? `Constelação de ${signo}` : 'Mapa das Estrelas'}
                </p>
                <div
                  className="rounded-2xl overflow-hidden"
                  style={{ boxShadow: `0 0 40px ${primaryColor}30` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagens.starUrl}
                    alt={signo ? `Constelação de ${signo}` : 'Mapa das estrelas'}
                    className="w-full aspect-square object-cover"
                  />
                </div>
                <a
                  href={imagens.starUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-2.5 rounded-xl text-center text-xs transition"
                  style={{
                    background: `${primaryColor}10`,
                    border: `1px solid ${primaryColor}20`,
                    color: `${primaryColor}cc`,
                  }}
                >
                  Baixar mapa ↗
                </a>
              </div>
            )}

            {/* Fase da Lua */}
            {imagens.moonUrl && (
              <div className="space-y-2">
                <p className="text-white/30 text-xs uppercase tracking-widest text-center">
                  Fase da Lua
                </p>
                <div
                  className="rounded-2xl overflow-hidden"
                  style={{ boxShadow: `0 0 30px ${primaryColor}20` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagens.moonUrl}
                    alt="Fase da lua"
                    className="w-full object-cover"
                  />
                </div>
                <a
                  href={imagens.moonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-2.5 rounded-xl text-center text-xs transition"
                  style={{
                    background: `${primaryColor}10`,
                    border: `1px solid ${primaryColor}20`,
                    color: `${primaryColor}cc`,
                  }}
                >
                  Baixar fase da lua ↗
                </a>
              </div>
            )}

            {/* Detalhes */}
            <div className="text-center space-y-1 pt-1">
              {presente.nome_criador && presente.nome_destinatario && (
                <p className="text-white/70 text-sm font-medium">
                  {presente.nome_criador} & {presente.nome_destinatario}
                </p>
              )}
              {dataFormatada && (
                <p className="text-white/40 text-xs">{dataFormatada}</p>
              )}
              {meta.cidade_encontro ? (
                <p className="text-white/30 text-xs">{meta.cidade_encontro}</p>
              ) : (
                <p className="text-white/20 text-xs italic">
                  Coordenadas aproximadas — adicione a cidade para maior precisão
                </p>
              )}
            </div>
          </div>
        )}

        {/* Nota quando sem cidade mas com imagens */}
        {estado === 'pronto' && !temCidade && (
          <p className="text-white/20 text-xs text-center leading-relaxed">
            Para posicionamento exato das estrelas, o criador pode adicionar a cidade do primeiro encontro.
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
