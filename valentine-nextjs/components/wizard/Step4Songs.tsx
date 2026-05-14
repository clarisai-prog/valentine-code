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

export default function Step4Songs({ data, update, onNext, onBack }: Props) {
  const { upload, uploading, error } = useUpload()
  const inputRef = useRef<HTMLInputElement>(null)
  const [newSong, setNewSong] = useState({ title: '', artist: '', url: '' })
  const [mode, setMode] = useState<'upload' | 'link'>('upload')

  async function handleAudio(file: File) {
    if (data.songs.length >= 10) return
    const result = await upload(file, 'valentine/songs')
    if (result) {
      const songs = [...data.songs, {
        title: file.name.replace(/\.[^.]+$/, ''),
        artist: '',
        url: result.url,
      }]
      update({ songs })
    }
  }

  function addByLink() {
    if (!newSong.title.trim() || !newSong.url.trim()) return
    update({ songs: [...data.songs, { ...newSong }] })
    setNewSong({ title: '', artist: '', url: '' })
  }

  function removeSong(i: number) {
    update({ songs: data.songs.filter((_, idx) => idx !== i) })
  }

  function updateSong(i: number, patch: Partial<typeof newSong>) {
    const songs = data.songs.map((s, idx) => idx === i ? { ...s, ...patch } : s)
    update({ songs })
  }

  return (
    <WizardShell
      step={4} totalSteps={6}
      title="Músicas 🎵"
      subtitle="Playlist que toca na experiência. Opcional."
      onBack={onBack}
      onNext={onNext}
      nextLabel={data.songs.length > 0 ? 'Continuar →' : 'Pular esta etapa →'}
    >
      <div className="flex flex-col gap-4">
        {/* Toggle upload/link */}
        <div className="grid grid-cols-2 gap-2">
          {(['upload', 'link'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-xl py-2 text-sm font-medium transition border-2 ${
                mode === m
                  ? 'border-pink-500 bg-pink-500/20 text-white'
                  : 'border-white/10 text-white/40 hover:border-white/30'
              }`}
            >
              {m === 'upload' ? '📁 Fazer upload' : '🔗 Inserir link'}
            </button>
          ))}
        </div>

        {mode === 'upload' ? (
          <div
            className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center cursor-pointer hover:border-pink-400 transition"
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => { if (e.target.files?.[0]) handleAudio(e.target.files[0]) }}
            />
            <div className="text-3xl mb-2">{uploading ? '⏳' : '🎵'}</div>
            <p className="text-white/50 text-sm">
              {uploading ? 'Enviando...' : 'Clique para selecionar um arquivo de áudio (MP3, M4A)'}
            </p>
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <input
              className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
              placeholder="Título da música *"
              value={newSong.title}
              onChange={(e) => setNewSong({ ...newSong, title: e.target.value })}
            />
            <input
              className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
              placeholder="Artista (opcional)"
              value={newSong.artist}
              onChange={(e) => setNewSong({ ...newSong, artist: e.target.value })}
            />
            <input
              className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
              placeholder="URL do áudio (MP3 direto) *"
              value={newSong.url}
              onChange={(e) => setNewSong({ ...newSong, url: e.target.value })}
            />
            <button
              onClick={addByLink}
              disabled={!newSong.title.trim() || !newSong.url.trim()}
              className="bg-pink-500/80 hover:bg-pink-500 disabled:opacity-40 text-white rounded-xl py-2 text-sm transition"
            >
              + Adicionar
            </button>
          </div>
        )}

        {/* Lista de músicas */}
        {data.songs.length > 0 && (
          <div className="flex flex-col gap-2 mt-1">
            {data.songs.map((song, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
                <span className="text-pink-400">♫</span>
                <div className="flex-1 min-w-0">
                  <input
                    className="w-full bg-transparent text-white text-sm focus:outline-none"
                    value={song.title}
                    onChange={(e) => updateSong(i, { title: e.target.value })}
                  />
                  <input
                    className="w-full bg-transparent text-white/40 text-xs focus:outline-none"
                    placeholder="Artista"
                    value={song.artist}
                    onChange={(e) => updateSong(i, { artist: e.target.value })}
                  />
                </div>
                <button onClick={() => removeSong(i)} className="text-white/30 hover:text-red-400 text-lg transition">×</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </WizardShell>
  )
}
