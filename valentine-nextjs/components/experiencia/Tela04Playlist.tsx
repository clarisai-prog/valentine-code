'use client'

import type { ExperienciaData, ConfigUniverso, PlaylistConfig } from './types'
import { UNIVERSOS } from '@/lib/universos'
import type { UniversoId } from '@/lib/universos'

interface Props {
  data: ExperienciaData
  onContinuar: () => void
}

const NOME_MODULO: Record<string, string> = {
  historias: 'Trilha Sonora Original', gamer: 'Soundtrack da Campanha',
  viagem: 'Músicas da Nossa Rota', musica: 'O Nosso Setlist',
  evolucao: 'Playlist de Treino do Casal', futebol: 'Hino do Nosso Time',
  pet: 'As Músicas da Nossa Casa', astros: 'Frequências do Nosso Destino',
  anime: 'Opening do Nosso Anime', motores: 'Trilha da Nossa Estrada',
  agro: 'Os Modões do Casal', fe: 'Louvor do Nosso Amor',
}

function getEmbedUrl(config: PlaylistConfig): string | null {
  const url = config.url_original ?? ''
  if (!url) return null

  // Spotify
  const spotifyTrack = url.match(/open\.spotify\.com\/track\/([^?]+)/)
  if (spotifyTrack) return `https://open.spotify.com/embed/track/${spotifyTrack[1]}?utm_source=generator`
  const spotifyPlaylist = url.match(/open\.spotify\.com\/playlist\/([^?]+)/)
  if (spotifyPlaylist) return `https://open.spotify.com/embed/playlist/${spotifyPlaylist[1]}?utm_source=generator`
  const spotifyAlbum = url.match(/open\.spotify\.com\/album\/([^?]+)/)
  if (spotifyAlbum) return `https://open.spotify.com/embed/album/${spotifyAlbum[1]}?utm_source=generator`

  // YouTube
  const ytShort = url.match(/youtu\.be\/([^?]+)/)
  const ytFull = url.match(/youtube\.com\/watch\?v=([^&]+)/)
  const ytId = ytShort?.[1] ?? ytFull?.[1]
  if (ytId) return `https://www.youtube-nocookie.com/embed/${ytId}`

  return null
}

function isSpotify(url: string) {
  return url.includes('spotify.com')
}

export default function Tela04Playlist({ data, onContinuar }: Props) {
  const { presente, playlist } = data
  const config = (presente.config_universo as ConfigUniverso) ?? {}
  const universoId = config.universo_principal as UniversoId | undefined
  const universo = universoId ? UNIVERSOS[universoId] : null
  const primaryColor = universo?.paleta.botoes ?? '#ec4899'
  const moduloNome = universoId ? (NOME_MODULO[universoId] ?? 'Playlist do Casal') : 'Playlist do Casal'

  if (!playlist) return null

  const playlistConfig = playlist.config as unknown as PlaylistConfig
  const embedUrl = playlistConfig.tipo !== 'manual' ? getEmbedUrl(playlistConfig) : null
  const isManual = playlistConfig.tipo === 'manual'
  const musicas = playlistConfig.musicas_manuais ?? []

  const embedHeight = playlistConfig.url_original?.includes('/track/')
    ? 152
    : playlistConfig.url_original?.includes('/playlist/') || playlistConfig.url_original?.includes('/album/')
      ? 352
      : 320

  return (
    <section
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: universo?.paleta.background ?? '#0d0d0f' }}
    >
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">
            {universo?.microcopys.playlist ?? 'Playlist'}
          </p>
          <p className="text-lg font-semibold text-white">{moduloNome}</p>
        </div>

        {embedUrl ? (
          <iframe
            src={embedUrl}
            width="100%"
            height={embedHeight}
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="rounded-2xl overflow-hidden"
          />
        ) : isManual && musicas.length > 0 ? (
          <div
            className="rounded-2xl overflow-hidden"
            style={{ border: `1px solid ${primaryColor}20` }}
          >
            {musicas.map((m, i) => (
              <div
                key={i}
                className="px-4 py-3 flex items-start gap-3"
                style={{ borderBottom: i < musicas.length - 1 ? `1px solid ${primaryColor}10` : undefined }}
              >
                <span style={{ color: primaryColor }} className="mt-0.5 text-sm">♪</span>
                <div>
                  <p className="text-white/90 text-sm font-medium">{m.titulo}</p>
                  <p className="text-white/40 text-xs">{m.artista}</p>
                  {m.motivo && (
                    <p className="text-white/30 text-xs italic mt-0.5">&ldquo;{m.motivo}&rdquo;</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : playlistConfig.url_original ? (
          <a
            href={playlistConfig.url_original}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-4 rounded-2xl text-center font-medium transition"
            style={{ background: `${primaryColor}20`, color: primaryColor }}
          >
            🎵 Abrir playlist →
          </a>
        ) : null}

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
