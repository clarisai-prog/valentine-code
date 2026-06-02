'use client'

import { useState, useRef, useCallback } from 'react'
import type { WizardData, YoutubeFaixa } from '@/app/criar/_hooks/useWizard'
import { PLANO_LIMITE_PLAYLIST } from '@/lib/presente/presenteConfig'
import type { YoutubeTrack } from '@/lib/youtube/search'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
}

/** Extrai o videoId (11 chars) de qualquer URL do YouTube — fallback "colar link". */
function extractYoutubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|music\.youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
  )
  if (m) return m[1]
  // Cola só o ID puro?
  if (/^[A-Za-z0-9_-]{11}$/.test(url.trim())) return url.trim()
  return null
}

export default function StepConstrucaoPlaylist({ data, update }: Props) {
  const limite = PLANO_LIMITE_PLAYLIST[data.plano_tipo] ?? 10

  // Faixas atuais (só shape novo 'youtube'; rascunhos antigos começam vazios).
  const faixas: YoutubeFaixa[] =
    data.playlist?.tipo === 'youtube' ? data.playlist.faixas : []

  const [artistaQuery, setArtistaQuery] = useState('')
  const [tituloQuery, setTituloQuery] = useState('')
  const [results, setResults] = useState<YoutubeTrack[]>([])
  const [loading, setLoading] = useState(false)
  const [erroBusca, setErroBusca] = useState<string | null>(null)
  const [jaBuscou, setJaBuscou] = useState(false)
  const [linkInput, setLinkInput] = useState('')
  const [linkErro, setLinkErro] = useState<string | null>(null)
  // IDs cujas thumbs falharam ao carregar → mostra placeholder 🎵 em vez do
  // ícone de imagem quebrada (defesa caso o host mude ou a thumb não exista).
  const [brokenThumbs, setBrokenThumbs] = useState<Set<string>>(new Set())
  const abortRef = useRef<AbortController | null>(null)

  const cheio = faixas.length >= limite

  const commit = useCallback(
    (next: YoutubeFaixa[]) => {
      update({ playlist: next.length ? { tipo: 'youtube', faixas: next } : null })
    },
    [update],
  )

  // Busca sob demanda (clique no botão / Enter) — 1 chamada por busca, sem
  // debounce por tecla. Economiza cota (search.list = 100 unidades/chamada) e
  // melhora o acerto ao montar a query com "artista + título".
  const buscar = useCallback(async () => {
    const q = [artistaQuery, tituloQuery].map((s) => s.trim()).filter(Boolean).join(' ')
    if (q.length < 2) {
      setErroBusca('Digite o cantor/banda e/ou o título da música.')
      setResults([])
      return
    }
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setLoading(true)
    setErroBusca(null)
    setJaBuscou(true)
    try {
      const res = await fetch(`/api/youtube/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        setResults([])
        setErroBusca(body?.error || 'Não consegui buscar agora. Cole o link da música abaixo.')
      } else {
        setResults(Array.isArray(body.results) ? body.results : [])
        if (!body.results?.length) setErroBusca('Nenhum resultado. Tente outro termo ou cole o link.')
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') {
        setErroBusca('Não consegui buscar agora. Cole o link da música abaixo.')
      }
    } finally {
      setLoading(false)
    }
  }, [artistaQuery, tituloQuery])

  function addTrack(t: YoutubeTrack) {
    if (cheio || faixas.some((f) => f.youtube_id === t.youtube_id)) return
    commit([
      ...faixas,
      { youtube_id: t.youtube_id, titulo: t.titulo, artista: t.artista, thumb_url: t.thumb_url },
    ])
  }

  function addFromLink() {
    setLinkErro(null)
    const id = extractYoutubeId(linkInput)
    if (!id) {
      setLinkErro('Não reconheci esse link do YouTube.')
      return
    }
    if (cheio) return
    if (faixas.some((f) => f.youtube_id === id)) {
      setLinkErro('Essa música já está na lista.')
      return
    }
    commit([...faixas, { youtube_id: id, titulo: '', artista: '', thumb_url: '' }])
    setLinkInput('')
  }

  function updateFaixa(i: number, patch: Partial<YoutubeFaixa>) {
    commit(faixas.map((f, idx) => (idx === i ? { ...f, ...patch } : f)))
  }

  function removeFaixa(i: number) {
    commit(faixas.filter((_, idx) => idx !== i))
  }

  function moveFaixa(i: number, dir: -1 | 1) {
    const j = i + dir
    if (j < 0 || j >= faixas.length) return
    const next = [...faixas]
    ;[next[i], next[j]] = [next[j], next[i]]
    commit(next)
  }

  const inputClass = 'w-full rounded-xl px-4 py-3 text-sm outline-none transition-all'
  const fieldStyle: React.CSSProperties = {
    backgroundColor: 'var(--wiz-input-bg)',
    border: '1.5px solid var(--wiz-border)',
    color: 'var(--wiz-text)',
  }

  return (
    <div className="space-y-5">
      {/* Busca */}
      <div>
        <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
          Buscar música no YouTube
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Cantor / banda"
            value={artistaQuery}
            onChange={(e) => setArtistaQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); buscar() } }}
            className={inputClass}
            style={fieldStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
          <input
            type="text"
            placeholder="Música / título"
            value={tituloQuery}
            onChange={(e) => setTituloQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); buscar() } }}
            className={inputClass}
            style={fieldStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
          <button
            onClick={buscar}
            disabled={loading || (!artistaQuery.trim() && !tituloQuery.trim())}
            className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium whitespace-nowrap transition-all disabled:opacity-40"
            style={{ background: 'var(--wiz-rose)', color: '#fff' }}
          >
            {loading ? (
              <span
                className="w-4 h-4 rounded-full animate-spin"
                style={{ border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff' }}
              />
            ) : (
              '🔎'
            )}
            Buscar
          </button>
        </div>
        <p className="text-xs mt-1" style={{ color: 'var(--wiz-muted)' }}>
          {faixas.length}/{limite} músicas adicionadas
        </p>
      </div>

      {/* Resultados da busca */}
      {results.length > 0 && (
        <div className="space-y-2">
          {results.map((t) => {
            const jaAdd = faixas.some((f) => f.youtube_id === t.youtube_id)
            return (
              <div
                key={t.youtube_id}
                className="flex items-center gap-3 rounded-xl px-3 py-2"
                style={{ background: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
              >
                {t.thumb_url && !brokenThumbs.has(t.youtube_id) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={t.thumb_url}
                    alt=""
                    className="w-16 h-10 rounded-md object-cover flex-shrink-0"
                    onError={() => setBrokenThumbs((s) => new Set(s).add(t.youtube_id))}
                  />
                ) : (
                  <div className="w-16 h-10 rounded-md flex-shrink-0 flex items-center justify-center text-base" style={{ background: 'var(--wiz-border)' }}>🎵</div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--wiz-text)' }}>{t.titulo}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--wiz-muted)' }}>{t.artista}</div>
                </div>
                <button
                  onClick={() => addTrack(t)}
                  disabled={jaAdd || cheio}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-40"
                  style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
                >
                  {jaAdd ? '✓ Adicionada' : '+ Adicionar'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Fallback: colar link (quando a busca falha ou prefere o link) */}
      {(erroBusca || jaBuscou) && (
        <details className="rounded-xl px-4 py-3" style={{ background: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }} open={!!erroBusca}>
          <summary className="text-xs font-medium cursor-pointer" style={{ color: 'var(--wiz-muted)' }}>
            {erroBusca ? `⚠️ ${erroBusca}` : 'Prefere colar o link da música?'}
          </summary>
          <div className="flex gap-2 mt-3">
            <input
              type="url"
              placeholder="https://youtu.be/..."
              value={linkInput}
              onChange={(e) => { setLinkInput(e.target.value); setLinkErro(null) }}
              className={inputClass}
              style={fieldStyle}
            />
            <button
              onClick={addFromLink}
              disabled={cheio || !linkInput.trim()}
              className="text-xs px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all disabled:opacity-40"
              style={{ background: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
            >
              + Adicionar
            </button>
          </div>
          {linkErro && <p className="text-xs mt-1.5" style={{ color: 'var(--wiz-rose)' }}>{linkErro}</p>}
        </details>
      )}

      {/* Faixas adicionadas */}
      {faixas.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--wiz-muted)' }}>
            Sua playlist
          </div>
          {faixas.map((f, i) => (
            <div
              key={`${f.youtube_id}-${i}`}
              className="rounded-xl p-3 space-y-2"
              style={{ background: 'var(--wiz-rose-light)', border: '1px solid var(--wiz-border)' }}
            >
              <div className="flex items-center gap-3">
                {f.thumb_url && !brokenThumbs.has(f.youtube_id) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={f.thumb_url}
                    alt=""
                    className="w-16 h-10 rounded-md object-cover flex-shrink-0"
                    onError={() => setBrokenThumbs((s) => new Set(s).add(f.youtube_id))}
                  />
                ) : (
                  <div className="w-16 h-10 rounded-md flex-shrink-0 flex items-center justify-center text-base" style={{ background: 'var(--wiz-border)' }}>🎵</div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <input
                    type="text"
                    placeholder="Título da música"
                    value={f.titulo}
                    onChange={(e) => updateFaixa(i, { titulo: e.target.value })}
                    className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                    style={fieldStyle}
                  />
                  <input
                    type="text"
                    placeholder="Artista (opcional)"
                    value={f.artista}
                    onChange={(e) => updateFaixa(i, { artista: e.target.value })}
                    className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                    style={fieldStyle}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => moveFaixa(i, -1)} disabled={i === 0} className="text-xs px-2 py-1 rounded disabled:opacity-30" style={{ color: 'var(--wiz-muted)' }} aria-label="Subir">▲</button>
                  <button onClick={() => moveFaixa(i, 1)} disabled={i === faixas.length - 1} className="text-xs px-2 py-1 rounded disabled:opacity-30" style={{ color: 'var(--wiz-muted)' }} aria-label="Descer">▼</button>
                  <button onClick={() => removeFaixa(i)} className="text-xs px-2 py-1 rounded" style={{ color: 'var(--wiz-rose)' }} aria-label="Remover">✕</button>
                </div>
              </div>
              <textarea
                placeholder="Por que essa música? (ex: tocou no nosso primeiro beijo) — opcional"
                value={f.mensagem ?? ''}
                onChange={(e) => updateFaixa(i, { mensagem: e.target.value })}
                rows={2}
                maxLength={300}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none resize-none"
                style={fieldStyle}
              />
            </div>
          ))}
        </div>
      )}

      {faixas.length === 0 && (
        <p className="text-xs text-center py-4" style={{ color: 'var(--wiz-muted)' }}>
          Busque e adicione as músicas que marcam a história de vocês. 🎶
        </p>
      )}
    </div>
  )
}
