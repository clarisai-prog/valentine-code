'use client'

import { useState } from 'react'
import WizardShell from './WizardShell'
import type { WizardData, PlaylistConfig } from '@/hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const TIPOS: { id: PlaylistConfig['tipo']; label: string; desc: string }[] = [
  { id: 'link_unico', label: '🔗 Link da playlist', desc: 'Cole o link do Spotify, YouTube etc.' },
  { id: 'playlist_pronta', label: '🎵 Playlist do Spotify', desc: 'Link público de uma playlist do Spotify' },
  { id: 'manual', label: '✍️ Músicas a dedo', desc: 'Adicione nome e artista de cada música' },
]

function WizardInput({
  label,
  placeholder,
  value,
  onChange,
  hint,
}: {
  label: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  return (
    <div>
      <label
        className="block text-xs font-medium uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}
      >
        {label}
      </label>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
        style={{
          backgroundColor: 'var(--wiz-input-bg)',
          borderColor: 'var(--wiz-border)',
          color: 'var(--wiz-text)',
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
      />
      {hint && <p className="mt-1 text-xs" style={{ color: 'var(--wiz-muted)' }}>{hint}</p>}
    </div>
  )
}

export default function Step6Playlist({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const playlistAtiva = data.modulos_ativos.playlist
  const [tipoSelecionado, setTipoSelecionado] = useState<PlaylistConfig['tipo']>(
    data.playlist?.tipo ?? 'link_unico'
  )

  function togglePlaylist() {
    update({ modulos_ativos: { ...data.modulos_ativos, playlist: !playlistAtiva } })
  }

  function setLink(url: string) {
    update({ playlist: { tipo: tipoSelecionado as 'link_unico' | 'playlist_pronta', url_original: url } })
  }

  function addMusica() {
    const manuais = data.playlist?.tipo === 'manual'
      ? data.playlist.musicas_manuais
      : []
    update({ playlist: { tipo: 'manual', musicas_manuais: [...manuais, { titulo: '', artista: '' }] } })
  }

  function updateMusica(i: number, field: 'titulo' | 'artista' | 'motivo', val: string) {
    if (data.playlist?.tipo !== 'manual') return
    const arr = data.playlist.musicas_manuais.map((m, idx) =>
      idx === i ? { ...m, [field]: val } : m
    )
    update({ playlist: { tipo: 'manual', musicas_manuais: arr } })
  }

  function removeMusica(i: number) {
    if (data.playlist?.tipo !== 'manual') return
    update({ playlist: { tipo: 'manual', musicas_manuais: data.playlist.musicas_manuais.filter((_, idx) => idx !== i) } })
  }

  const linkValue =
    data.playlist && data.playlist.tipo !== 'manual'
      ? data.playlist.url_original
      : ''

  const musicasManuais =
    data.playlist?.tipo === 'manual' ? data.playlist.musicas_manuais : []

  return (
    <WizardShell
      step={6}
      totalSteps={8}
      oriMessage="Uma boa playlist é o coração do presente. Pode ser a música do primeiro beijo, a que toca no carro, ou qualquer trilha que seja de vocês."
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      saving={saving}
      nextLabel="Próximo →"
    >
      <div className="mb-7">
        <h1
          className="font-display font-bold mb-1.5"
          style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
        >
          A{' '}
          <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
            playlist
          </span>{' '}
          de vocês
        </h1>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          Adicione as músicas que contam a história de vocês.
        </p>
      </div>

      {/* Toggle playlist */}
      <div
        className="flex items-center justify-between p-4 rounded-xl border mb-6"
        style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-input-bg)' }}
      >
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
            Incluir playlist no presente
          </p>
          <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
            A playlist aparece em uma seção dedicada
          </p>
        </div>
        <button
          onClick={togglePlaylist}
          className="w-11 h-6 rounded-full relative transition-all duration-200"
          style={{ backgroundColor: playlistAtiva ? 'var(--wiz-rose)' : 'var(--wiz-border)' }}
        >
          <span
            className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-200"
            style={{ left: playlistAtiva ? 22 : 2 }}
          />
        </button>
      </div>

      {playlistAtiva && (
        <div className="space-y-5">
          {/* Tipo */}
          <div className="grid gap-2">
            {TIPOS.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTipoSelecionado(t.id)
                  if (t.id === 'manual') {
                    update({ playlist: { tipo: 'manual', musicas_manuais: musicasManuais } })
                  } else {
                    update({ playlist: { tipo: t.id, url_original: linkValue } })
                  }
                }}
                className="flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-200"
                style={{
                  backgroundColor: tipoSelecionado === t.id ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                  borderColor: tipoSelecionado === t.id ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                }}
              >
                <span className="text-base mt-0.5">{t.label.split(' ')[0]}</span>
                <div>
                  <p className="text-sm font-medium" style={{ color: tipoSelecionado === t.id ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>
                    {t.label.slice(2)}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{t.desc}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Link input */}
          {(tipoSelecionado === 'link_unico' || tipoSelecionado === 'playlist_pronta') && (
            <WizardInput
              label="Link da playlist"
              placeholder="https://open.spotify.com/playlist/..."
              value={linkValue}
              onChange={setLink}
              hint="Cole o link público da sua playlist"
            />
          )}

          {/* Músicas manuais */}
          {tipoSelecionado === 'manual' && (
            <div className="space-y-3">
              {musicasManuais.map((m, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl border space-y-2"
                  style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-input-bg)' }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>
                      Música {i + 1}
                    </span>
                    <button
                      onClick={() => removeMusica(i)}
                      className="text-xs hover:opacity-70 transition"
                      style={{ color: 'var(--wiz-rose)' }}
                    >
                      remover
                    </button>
                  </div>
                  <input
                    placeholder="Título da música"
                    value={m.titulo}
                    onChange={(e) => updateMusica(i, 'titulo', e.target.value)}
                    className="w-full rounded-lg px-3 py-2 text-sm border outline-none"
                    style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-card)', color: 'var(--wiz-text)' }}
                  />
                  <input
                    placeholder="Artista"
                    value={m.artista}
                    onChange={(e) => updateMusica(i, 'artista', e.target.value)}
                    className="w-full rounded-lg px-3 py-2 text-sm border outline-none"
                    style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-card)', color: 'var(--wiz-text)' }}
                  />
                  <input
                    placeholder="Por que essa música? (opcional)"
                    value={m.motivo ?? ''}
                    onChange={(e) => updateMusica(i, 'motivo', e.target.value)}
                    className="w-full rounded-lg px-3 py-2 text-sm border outline-none"
                    style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-card)', color: 'var(--wiz-text)' }}
                  />
                </div>
              ))}
              <button
                onClick={addMusica}
                className="w-full py-2.5 rounded-xl border text-sm transition-all duration-200 hover:opacity-80"
                style={{ borderColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose)', borderStyle: 'dashed' }}
              >
                + Adicionar música
              </button>
            </div>
          )}
        </div>
      )}

      {!playlistAtiva && (
        <p className="text-sm text-center py-8" style={{ color: 'var(--wiz-muted)' }}>
          Playlist desativada — você pode ativar a qualquer momento.
        </p>
      )}
    </WizardShell>
  )
}
