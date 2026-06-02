'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { WizardData } from '@/app/criar/_hooks/useWizard'
import { PLANO_LIMITE_FOTOS } from '@/lib/presente/presenteConfig'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
}

interface FotoUploadItem { id: string; url: string }

export default function StepConstrucaoFotos({ data, presenteId }: Props) {
  const limite = PLANO_LIMITE_FOTOS[data.plano_tipo] ?? 8
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [capa, setCapa] = useState<FotoUploadItem | null>(null)
  const [galeria, setGaleria] = useState<FotoUploadItem[]>([])

  useEffect(() => {
    if (!presenteId) return
    fetch(`/api/presentes/${presenteId}/fotos`)
      .then((r) => r.json())
      .then((json) => {
        const fotos: Array<{ id: string; url_storage: string; tipo: string }> = json.fotos ?? []
        const c = fotos.find((f) => f.tipo === 'capa')
        const g = fotos.filter((f) => f.tipo === 'galeria')
        if (c) setCapa({ id: c.id, url: c.url_storage })
        setGaleria(g.map((f) => ({ id: f.id, url: f.url_storage })))
      })
      .catch(() => {})
  }, [presenteId])

  async function upload(file: File, tipo: 'capa' | 'galeria') {
    if (!presenteId) { setError('Crie o rascunho primeiro.'); return }
    if (tipo === 'galeria' && galeria.length >= limite) { setError(`Limite de ${limite} fotos atingido.`); return }
    setUploading(true)
    setError(null)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(`/api/presentes/${presenteId}/fotos?tipo=${tipo}`, { method: 'POST', body: form })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao enviar')
      const item: FotoUploadItem = { id: json.foto.id, url: json.foto.url_storage }
      if (tipo === 'capa') setCapa(item)
      else setGaleria((p) => [...p, item])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar foto')
    } finally {
      setUploading(false)
    }
  }

  async function remove(id: string, tipo: 'capa' | 'galeria') {
    if (!presenteId) return
    try {
      await fetch(`/api/presentes/${presenteId}/fotos/${id}`, { method: 'DELETE' })
      if (tipo === 'capa') setCapa(null)
      else setGaleria((p) => p.filter((f) => f.id !== id))
    } catch { /* ignore */ }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, tipo: 'capa' | 'galeria') {
    const file = e.target.files?.[0]
    if (file) upload(file, tipo)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'galeria')} />

      {/* Capa */}
      <div>
        <label className="block text-xs font-medium mb-2" style={{ color: 'var(--wiz-muted)' }}>
          Foto de capa <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional, formato wide)</span>
        </label>
        {capa ? (
          <div className="relative rounded-xl overflow-hidden aspect-video" style={{ border: '2px solid var(--wiz-rose)' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- preview de upload (blob/URL dinâmica); next/image não agrega aqui */}
            <img src={capa.url} alt="Capa" className="w-full h-full object-cover" />
            <button
              onClick={() => remove(capa.id, 'capa')}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-xs flex items-center justify-center hover:bg-black/70"
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              if (fileRef.current) {
                fileRef.current.dataset.tipo = 'capa'
                fileRef.current.click()
              }
            }}
            className="w-full rounded-xl border-2 border-dashed py-8 flex flex-col items-center gap-2 transition-all hover:opacity-70"
            style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
          >
            <span className="text-2xl">📷</span>
            <span className="text-xs">Clique para enviar capa</span>
          </button>
        )}
      </div>

      {/* Galeria */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>
            Galeria de fotos <span style={{ color: 'var(--wiz-rose)' }}>*</span>
          </label>
          <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
            {galeria.length}/{limite}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {galeria.map((f) => (
            <div key={f.id} className="relative aspect-square rounded-xl overflow-hidden group">
              {/* eslint-disable-next-line @next/next/no-img-element -- preview de upload (blob/URL dinâmica); next/image não agrega aqui */}
              <img src={f.url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => remove(f.id, 'galeria')}
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/50 text-white text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ✕
              </button>
            </div>
          ))}
          {galeria.length < limite && (
            <button
              onClick={() => {
                if (fileRef.current) {
                  fileRef.current.dataset.tipo = 'galeria'
                  fileRef.current.click()
                }
              }}
              disabled={uploading}
              className="aspect-square rounded-xl border-2 border-dashed flex items-center justify-center transition-all hover:opacity-70 disabled:opacity-40"
              style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
            >
              {uploading ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <span className="text-xl">+</span>}
            </button>
          )}
        </div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs mt-2" style={{ color: 'var(--wiz-rose)' }}>
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
