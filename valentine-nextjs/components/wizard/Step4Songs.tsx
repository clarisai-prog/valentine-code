'use client'

import { useState, useRef } from 'react'
import { WizardData } from '@/hooks/useWizard'
import { useUpload } from '@/hooks/useUpload'
import WizardShell from './WizardShell'

interface Props {
  data: WizardData
  update: (p: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

const MAX_SONGS = 10

export default function Step4Songs({ data, update, onNext, onBack }: Props) {
  const { upload, uploading, error } = useUpload()
  const inputRef = useRef<HTMLInputElement>(null)
  const [newSong, setNewSong] = useState({ title: '', artist: '', url: '' })
  const [mode, setMode] = useState<'upload' | 'link'>('upload')
  const [linkError, setLinkError] = useState<string | null>(null)

  async function handleAudio(file: File) {
    if (data.songs.length >= MAX_SONGS) return
    const result = await upload(file)
    if (result) {
      update({
        songs: [
          ...data.songs,
          {
            title: file.name.replace(/\.[^.]+$/, ''),
            artist: '',
            url: result.url,
          },
        ],
      })
    }
  }

  function addByLink() {
    setLinkError(null)
    if (!newSong.title.trim() || !newSong.url.trim()) {
      setLinkError('Título e URL são obrigatórios')
      return
    }
    try {
      const u = new URL(newSong.url)
      if (u.protocol !== 'https:') {
        setLinkError('Use apenas URLs https://')
        return
      }
    } catch {
      setLinkError('URL inválida')
      return
    }
    if (data.songs.length >= MAX_SONGS) {
      setLinkError(`Máximo de ${MAX_SONGS} músicas`)
      return
    }
    update({ songs: [...data.songs, { ...newSong }] })
    setNewSong({ title: '', artist: '', url: '' })
  }

  function removeSong(i: number) {
    update({ songs: data.songs.filter((_, idx) => idx !== i) })
  }

  function updateSong(i: number, patch: Partial<typeof newSong>) {
    const songs = data.songs.map((s, idx) => (idx === i ? { ...s, ...patch } : s))
    update({ songs })
  }

  return (
    <WizardShell
      step={4} totalSteps={6}
      title="Músicas"
      subtitle={`Playlist que toca na experiência. Opcional — até ${MAX_SONGS}.`}
      onBack={onBack}
      onNext={onNext}
      nextLabel={data.songs.length > 0 ? 'Continuar →' : 'Pular esta etapa →'}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-2">
          {(['upload', 'link'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`rounded-xl py-2 text-sm font-medium transition border-2 ${
                mode === m
                  ? 'border-pink-500 bg-pink-500/20 text-white'
                  : 'border-white/10 text-white/40 hover:border-white/30'
              }`}
            >
              {m === 'upload' ? 'Fazer upload' : 'Inserir link'}
            </button>
          ))}
        </div>

        {mode === 'upload' ? (
          <div
            className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center cursor-pointer hover:border-pink-400 transition"
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
            aria-label="Selecionar áudio"
            aria-busy={uploading}
          >
            <input
              ref={inputRef}
              type="file"
              accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handleAudio(e.target.files[0])
                e.target.value = ''
              }}
            />
            <div className="text-3xl mb-2" aria-hidden>{uploading ? '⏳' : '🎵'}</div>
            <p className="text-white/50 text-sm">
              {uploading ? 'Enviando...' : 'Clique para selecionar (MP3, M4A, WAV, OGG)'}
            </p>
            {error && (
              <p role="alert" className="text-red-400 text-xs mt-1">{error}</p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <input
              type="text"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
              placeholder="Título da música *"
              maxLength={120}
              value={newSong.title}
              onChange={(e) => setNewSong({ ...newSong, title: e.target.value })}
            />
            <input
              type="text"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
              placeholder="Artista (opcional)"
              maxLength={120}
              value={newSong.artist}
              onChange={(e) => setNewSong({ ...newSong, artist: e.target.value })}
            />
            <input
              type="url"
              inputMode="url"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
              placeholder="URL https:// do áudio *"
              maxLength={500}
              value={newSong.url}
              onChange={(e) => setNewSong({ ...newSong, url: e.target.value })}
            />
            {linkError && (
              <p role="alert" className="text-red-400 text-xs">{linkError}</p>
            )}
            <button
              type="button"
              onClick={addByLink}
              disabled={!newSong.title.trim() || !newSong.url.trim()}
              className="bg-pink-500/80 hover:bg-pink-500 disabled:opacity-40 text-white rounded-xl py-2 text-sm transition"
            >
              + Adicionar
            </button>
          </div>
        )}

        {data.songs.length > 0 && (
          <ul className="flex flex-col gap-2 mt-1" role="list">
            {data.songs.map((song, i) => (
              <li key={`${song.url}-${i}`} className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
                <span className="text-pink-400" aria-hidden>♫</span>
                <div className="flex-1 min-w-0">
                  <input
                    aria-label="Título"
                    className="w-full bg-transparent text-white text-sm focus:outline-none"
                    maxLength={120}
                    value={song.title}
                    onChange={(e) => updateSong(i, { title: e.target.value })}
                  />
                  <input
                    aria-label="Artista"
                    className="w-full bg-transparent text-white/40 text-xs focus:outline-none"
                    placeholder="Artista"
                    maxLength={120}
                    value={song.artist}
                    onChange={(e) => updateSong(i, { artist: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeSong(i)}
                  aria-label={`Remover ${song.title}`}
                  className="text-white/30 hover:text-red-400 text-lg transition"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </WizardShell>
  )
}
