'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'
import type { PresenteSummary } from '@/app/dashboard/_hooks/usePresentes'
import { Trash2, ImageIcon, Plus } from 'lucide-react'

interface Foto {
  id: string
  url_storage: string
  legenda: string | null
  data_foto?: string | null
  tipo: 'capa' | 'playlist' | 'galeria'
  ordem: number
}

const inputStyle = { backgroundColor: 'var(--wiz-bg)', border: '1px solid var(--wiz-border)' } as const

function FotoCard({
  presenteId,
  foto,
  onDeleted,
}: {
  presenteId: string
  foto: Foto
  onDeleted: (id: string) => void
}) {
  const [legenda, setLegenda] = useState(foto.legenda ?? '')
  const [dataFoto, setDataFoto] = useState((foto.data_foto ?? '').slice(0, 10))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const dirty = legenda !== (foto.legenda ?? '') || dataFoto !== (foto.data_foto ?? '').slice(0, 10)

  async function salvar() {
    setSaving(true); setErr(null); setSaved(false)
    // Envia só o que mudou: editar SÓ a legenda não toca em `data_foto` → funciona
    // mesmo sem a migration 034 (a coluna `data_foto` só é exigida ao editar a data).
    const patch: Record<string, string | null> = {}
    if (legenda !== (foto.legenda ?? '')) patch.legenda = legenda || null
    if (dataFoto !== (foto.data_foto ?? '').slice(0, 10)) patch.data_foto = dataFoto || null
    try {
      if (Object.keys(patch).length > 0) {
        await apiFetch(`/api/presentes/${presenteId}/fotos/${foto.id}`, { method: 'PATCH', body: patch })
      }
      foto.legenda = legenda || null
      foto.data_foto = dataFoto || null
      setSaved(true); setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      setErr(e instanceof ApiClientError ? e.message : 'Erro ao salvar.')
    } finally { setSaving(false) }
  }

  async function apagar() {
    if (!confirming) { setConfirming(true); setTimeout(() => setConfirming(false), 3500); return }
    setDeleting(true)
    try {
      await apiFetch(`/api/presentes/${presenteId}/fotos/${foto.id}`, { method: 'DELETE' })
      onDeleted(foto.id)
    } catch (e) {
      setErr(e instanceof ApiClientError ? e.message : 'Erro ao apagar.')
      setDeleting(false)
    }
  }

  return (
    <div className="rounded-xl overflow-hidden flex flex-col" style={{ border: '1px solid var(--wiz-border)' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={foto.url_storage} alt={foto.legenda ?? 'Foto'} className="w-full aspect-square object-cover" />
      <div className="p-2.5 space-y-2">
        <input
          value={legenda}
          onChange={(e) => setLegenda(e.target.value)}
          maxLength={300}
          placeholder="Legenda…"
          className="w-full rounded-lg px-2.5 py-1.5 text-xs"
          style={inputStyle}
        />
        <input
          type="date"
          value={dataFoto}
          onChange={(e) => setDataFoto(e.target.value)}
          className="w-full rounded-lg px-2.5 py-1.5 text-xs"
          style={inputStyle}
        />
        {err && <p className="text-[11px]" style={{ color: '#C94A4A' }}>{err}</p>}
        <div className="flex items-center gap-2">
          <button
            onClick={salvar}
            disabled={!dirty || saving}
            className="flex-1 text-[11px] px-2 py-1.5 rounded-full font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
            style={{ backgroundColor: 'var(--wiz-rose)' }}
          >
            {saving ? 'Salvando…' : saved ? 'Salvo ✓' : 'Salvar'}
          </button>
          <button
            onClick={apagar}
            disabled={deleting}
            title="Apagar foto"
            className="text-[11px] px-2.5 py-1.5 rounded-full font-semibold transition hover:opacity-90 disabled:opacity-40"
            style={{ color: confirming ? '#fff' : '#C94A4A', backgroundColor: confirming ? '#C94A4A' : 'transparent', border: '1px solid #E7C3C3' }}
          >
            {deleting ? '…' : confirming ? 'Confirmar?' : <Trash2 size={13} />}
          </button>
        </div>
      </div>
    </div>
  )
}

const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif'

function PresenteBloco({ presente }: { presente: PresenteSummary }) {
  const [fotos, setFotos] = useState<Foto[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      const r = await apiFetch<{ fotos: Foto[] }>(`/api/presentes/${presente.id}/fotos`)
      setFotos((r.fotos ?? []).filter((f) => f.tipo !== 'playlist'))
    } catch (e) {
      setErr(e instanceof ApiClientError ? e.message : (e as Error).message)
    }
  }, [presente.id])

  useEffect(() => { void load() }, [load])

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true); setErr(null)
    try {
      for (const file of Array.from(files)) {
        const form = new FormData()
        form.append('file', file)
        const res = await fetch(`/api/presentes/${presente.id}/fotos?tipo=galeria`, { method: 'POST', body: form })
        if (!res.ok) {
          const j = await res.json().catch(() => ({}))
          throw new Error(j.error ?? 'Falha ao enviar a foto')
        }
      }
      await load()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Falha ao enviar a foto')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
          {presente.nomeCriador} → {presente.nomeDestinatario}
          {fotos && <span className="ml-2 text-xs font-normal" style={{ color: 'var(--wiz-muted)' }}>({fotos.length})</span>}
        </h2>
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: 'var(--wiz-rose)' }}
        >
          <Plus size={13} />
          {uploading ? 'Enviando…' : 'Adicionar fotos'}
        </button>
        <input ref={fileRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => handleFiles(e.target.files)} />
      </div>

      {err && <p className="text-[11px] mb-2" style={{ color: '#C94A4A' }}>{err}</p>}

      {fotos === null ? (
        <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Carregando fotos…</p>
      ) : fotos.length === 0 ? (
        <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Nenhuma foto ainda — use “Adicionar fotos”.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {fotos.map((f) => (
            <FotoCard
              key={f.id}
              presenteId={presente.id}
              foto={f}
              onDeleted={(id) => setFotos((prev) => (prev ?? []).filter((x) => x.id !== id))}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default function GaleriaView({ presentes }: { presentes: PresenteSummary[] }) {
  return (
    <>
      <header className="mb-6">
        <h1 className="font-display font-bold" style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', color: 'var(--wiz-text)' }}>
          Galeria
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
          As fotos dos seus presentes — adicione, edite a legenda/data ou apague.
        </p>
      </header>

      {presentes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center" style={{ color: 'var(--wiz-muted)' }}>
          <ImageIcon size={32} strokeWidth={1.5} />
          <p className="text-sm mt-3">Crie um presente para começar a adicionar fotos.</p>
        </div>
      ) : (
        presentes.map((p) => <PresenteBloco key={p.id} presente={p} />)
      )}
    </>
  )
}
