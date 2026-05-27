'use client'

import { useState } from 'react'
import type { WizardData, PlaylistConfig } from '@/app/criar/_hooks/useWizard'
import { PLANO_LIMITE_PLAYLIST } from '@/lib/presente/presenteConfig'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
}

const TIPOS: { id: PlaylistConfig['tipo']; label: string; desc: string }[] = [
  { id: 'link_unico', label: '🔗 Link da playlist', desc: 'Cole o link do Spotify, YouTube etc.' },
  { id: 'playlist_pronta', label: '🎵 Playlist do Spotify', desc: 'Link público de uma playlist do Spotify' },
  { id: 'manual', label: '✍️ Músicas a dedo', desc: 'Adicione nome e artista de cada música' },
]

export default function StepConstrucaoPlaylist({ data, update }: Props) {
  const limite = PLANO_LIMITE_PLAYLIST[data.plano_tipo] ?? 10
  const [tipoSelecionado, setTipoSelecionado] = useState<PlaylistConfig['tipo']>(
    data.playlist?.tipo ?? 'link_unico'
  )

  const playlist = data.playlist
  const count = playlist?.tipo === 'manual' ? playlist.musicas_manuais.length : (playlist ? 1 : 0)

  function setLink(url: string) {
    update({ playlist: { tipo: tipoSelecionado as 'link_unico' | 'playlist_pronta', url_original: url } })
  }

  function addMusica() {
    const manuais = playlist?.tipo === 'manual' ? playlist.musicas_manuais : []
    if (manuais.length >= limite) return
    update({ playlist: { tipo: 'manual', musicas_manuais: [...manuais, { titulo: '', artista: '' }] } })
  }

  function updateMusica(i: number, field: 'titulo' | 'artista' | 'motivo', val: string) {
    if (playlist?.tipo !== 'manual') return
    const arr = playlist.musicas_manuais.map((m, idx) => idx === i ? { ...m, [field]: val } : m)
    update({ playlist: { tipo: 'manual', musicas_manuais: arr } })
  }

  function removeMusica(i: number) {
    if (playlist?.tipo !== 'manual') return
    const arr = playlist.musicas_manuais.filter((_, idx) => idx !== i)
    update({ playlist: { tipo: 'manual', musicas_manuais: arr } })
  }

  const inputClass = 'w-full rounded-xl px-4 py-3 text-sm outline-none transition-all'
  const fieldStyle: React.CSSProperties = {
    backgroundColor: 'var(--wiz-input-bg)',
    border: '1.5px solid var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  return (
    <div className="space-y-5">
      {/* Tipo */}
      <div className="space-y-2">
        {TIPOS.map(({ id, label, desc }) => (
          <button
            key={id}
            onClick={() => {
              setTipoSelecionado(id)
              if (id !== 'manual') update({ playlist: null })
              else update({ playlist: { tipo: 'manual', musicas_manuais: [] } })
            }}
            className="w-full text-left rounded-xl px-4 py-3 border transition-all"
            style={{
              background: tipoSelecionado === id ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
              borderColor: tipoSelecionado === id ? 'var(--wiz-rose)' : 'var(--wiz-border)',
            }}
          >
            <div className="text-sm font-semibold" style={{ color: tipoSelecionado === id ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>{label}</div>
            <div className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{desc}</div>
          </button>
        ))}
      </div>

      {/* Link */}
      {(tipoSelecionado === 'link_unico' || tipoSelecionado === 'playlist_pronta') && (
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            Cole o link <span style={{ color: 'var(--wiz-rose)' }}>*</span>
          </label>
          <input
            type="url"
            placeholder="https://open.spotify.com/..."
            value={playlist?.tipo === tipoSelecionado ? (playlist as { url_original: string }).url_original : ''}
            onChange={(e) => setLink(e.target.value)}
            className={inputClass}
            style={fieldStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
        </div>
      )}

      {/* Manual */}
      {tipoSelecionado === 'manual' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>
              Músicas ({count}/{limite})
            </span>
            <button
              onClick={addMusica}
              disabled={count >= limite}
              className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-40"
              style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
            >
              + Adicionar
            </button>
          </div>
          {playlist?.tipo === 'manual' && playlist.musicas_manuais.map((m, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  placeholder="Título da música"
                  value={m.titulo}
                  onChange={(e) => updateMusica(i, 'titulo', e.target.value)}
                  className={inputClass}
                  style={fieldStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                />
                <input
                  type="text"
                  placeholder="Artista"
                  value={m.artista}
                  onChange={(e) => updateMusica(i, 'artista', e.target.value)}
                  className={inputClass}
                  style={fieldStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                />
              </div>
              <button
                onClick={() => removeMusica(i)}
                className="text-xs px-2 py-2 rounded-lg mt-1"
                style={{ color: 'var(--wiz-rose)' }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
