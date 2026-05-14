'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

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

  if (!songs?.length) return null

  async function toggleLove(index: number, song: SongData) {
    const next = new Set(loved)
    if (next.has(index)) {
      next.delete(index)
    } else {
      next.add(index)
      await fetch('/api/loved-songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, songIndex: index, songTitle: song.title }),
      }).catch(() => {})
    }
    setLoved(next)
  }

  return (
    <div className="glass rounded-2xl p-6">
      <p className="text-pink-300 text-sm uppercase tracking-widest mb-5 text-center">
        🎵 Nossa Playlist
      </p>
      <div className="flex flex-col gap-3">
        {songs.map((song, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${
              playing === i ? 'bg-pink-500/20 border border-pink-500/40' : 'bg-white/5 hover:bg-white/10'
            }`}
          >
            {/* Play button */}
            <button
              onClick={() => setPlaying(playing === i ? null : i)}
              className="text-2xl flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-pink-500/30 transition"
              aria-label={playing === i ? 'Pausar' : 'Reproduzir'}
            >
              {playing === i ? '⏸' : '▶️'}
            </button>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm truncate">{song.title}</p>
              {song.artist && (
                <p className="text-white/50 text-xs truncate">{song.artist}</p>
              )}
            </div>

            {/* Love button */}
            <button
              onClick={() => toggleLove(i, song)}
              className="text-xl flex-shrink-0 transition-transform hover:scale-125 active:scale-90"
              aria-label={loved.has(i) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            >
              {loved.has(i) ? '❤️' : '🤍'}
            </button>
          </motion.div>
        ))}
      </div>
      {playing !== null && songs[playing] && (
        <audio
          key={playing}
          src={songs[playing].url}
          autoPlay
          onEnded={() => setPlaying(null)}
          className="hidden"
        />
      )}
    </div>
  )
}
