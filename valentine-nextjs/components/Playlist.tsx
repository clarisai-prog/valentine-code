'use client'

import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { apiFetch } from '@/lib/apiClient'

export interface SongData {
  title: string
  artist?: string
  url: string
}

interface Props {
  songs: SongData[]
  slug: string
}

export default function Playlist({ songs, slug }: Props) {
  const [loved, setLoved] = useState<Set<number>>(new Set())
  const [playing, setPlaying] = useState<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  if (!songs?.length) return null

  async function toggleLove(index: number, song: SongData) {
    setLoved((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
    // Best-effort: backend é idempotente, sem await blocking.
    apiFetch('/api/loved-songs', {
      method: 'POST',
      body: { slug, songIndex: index, songTitle: song.title },
      timeoutMs: 8_000,
    }).catch(() => null)
  }

  return (
    <div className="glass rounded-2xl p-6">
      <p className="text-pink-300 text-sm uppercase tracking-widest mb-5 text-center">
        Nossa playlist
      </p>
      <ul className="flex flex-col gap-3" role="list">
        {songs.map((song, i) => {
          const isPlaying = playing === i
          const isLoved = loved.has(i)
          return (
            <motion.li
              key={`${song.url}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.3) }}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                isPlaying ? 'bg-pink-500/20 border border-pink-500/40' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => setPlaying(isPlaying ? null : i)}
                className="text-2xl flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-pink-500/30 transition"
                aria-label={isPlaying ? `Pausar ${song.title}` : `Reproduzir ${song.title}`}
                aria-pressed={isPlaying}
              >
                {isPlaying ? '⏸' : '▶'}
              </button>

              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm truncate">{song.title}</p>
                {song.artist && (
                  <p className="text-white/50 text-xs truncate">{song.artist}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggleLove(i, song)}
                className="text-xl flex-shrink-0 transition-transform hover:scale-125 active:scale-90"
                aria-label={isLoved ? 'Remover dos favoritos' : 'Marcar como favorita'}
                aria-pressed={isLoved}
              >
                {isLoved ? '❤️' : '🤍'}
              </button>
            </motion.li>
          )
        })}
      </ul>

      {playing !== null && songs[playing] && (
        <audio
          ref={audioRef}
          key={songs[playing].url}
          src={songs[playing].url}
          autoPlay
          onEnded={() => setPlaying(null)}
          onError={() => setPlaying(null)}
          preload="metadata"
          className="hidden"
        />
      )}
    </div>
  )
}
