'use client'

// Lógica da playlist (Ato 4 · Música) extraída do StepConstrucaoPlaylist do /criar,
// pra a casca editorial nova (MusicaEditorial) reusar SEM tocar o componente vivo.
// Cópia fiel do comportamento — busca YouTube, colar-link, faixas (reordenar/editar).
// Some no flip junto com o componente velho. Não há hook compartilhado a reusar.
import { useState, useRef, useCallback } from 'react'
import type { WizardData, YoutubeFaixa } from '@/app/criar/_hooks/useWizard'
import { PLANO_LIMITE_PLAYLIST } from '@/lib/presente/presenteConfig'
import type { YoutubeTrack } from '@/lib/youtube/search'

/** Extrai o videoId (11 chars) de qualquer URL do YouTube — fallback "colar link". */
export function extractYoutubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|music\.youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
  )
  if (m) return m[1]
  if (/^[A-Za-z0-9_-]{11}$/.test(url.trim())) return url.trim()
  return null
}

export function useMusicaPlaylist(data: WizardData, update: (patch: Partial<WizardData>) => void) {
  const limite = PLANO_LIMITE_PLAYLIST[data.plano_tipo] ?? 10
  const faixas: YoutubeFaixa[] = data.playlist?.tipo === 'youtube' ? data.playlist.faixas : []

  const [artistaQuery, setArtistaQuery] = useState('')
  const [tituloQuery, setTituloQuery] = useState('')
  const [results, setResults] = useState<YoutubeTrack[]>([])
  const [loading, setLoading] = useState(false)
  const [erroBusca, setErroBusca] = useState<string | null>(null)
  const [jaBuscou, setJaBuscou] = useState(false)
  const [linkInput, setLinkInput] = useState('')
  const [linkErro, setLinkErro] = useState<string | null>(null)
  const [brokenThumbs, setBrokenThumbs] = useState<Set<string>>(new Set())
  const abortRef = useRef<AbortController | null>(null)

  const cheio = faixas.length >= limite
  const markBroken = (id: string) => setBrokenThumbs((s) => new Set(s).add(id))

  const commit = useCallback(
    (next: YoutubeFaixa[]) => {
      update({ playlist: next.length ? { tipo: 'youtube', faixas: next } : null })
    },
    [update],
  )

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
    commit([...faixas, { youtube_id: t.youtube_id, titulo: t.titulo, artista: t.artista, thumb_url: t.thumb_url }])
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

  return {
    faixas, limite, cheio,
    artistaQuery, setArtistaQuery, tituloQuery, setTituloQuery,
    results, loading, erroBusca, jaBuscou,
    linkInput, setLinkInput, linkErro,
    brokenThumbs, markBroken,
    buscar, addTrack, addFromLink, updateFaixa, removeFaixa, moveFaixa,
  }
}
