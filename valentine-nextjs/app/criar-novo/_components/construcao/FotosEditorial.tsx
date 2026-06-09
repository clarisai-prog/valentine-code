'use client'

// Fotos — pele nova. Dropzones editoriais (ícone fino, copy quente, sem emoji) e
// galeria com leve ar de foto impressa (borda branca + sombra + tilt sutil que
// endireita no hover). Reusa a lógica de upload (/api/presentes/[id]/fotos) —
// copiada do StepConstrucaoFotos, porque o wizard vivo não é tocado.

import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ImagePlus, Plus, X } from 'lucide-react'
import type { WizardData } from '@/app/criar/_hooks/useWizard'
import { PLANO_LIMITE_FOTOS } from '@/lib/presente/presenteConfig'

interface Props {
  data: WizardData
  presenteId: string | null
}

interface FotoItem { id: string; url: string }

export default function FotosEditorial({ data, presenteId }: Props) {
  const limite = PLANO_LIMITE_FOTOS[data.plano_tipo] ?? 8
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [capa, setCapa] = useState<FotoItem | null>(null)
  const [galeria, setGaleria] = useState<FotoItem[]>([])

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
      const item: FotoItem = { id: json.foto.id, url: json.foto.url_storage }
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

  function pick(tipo: 'capa' | 'galeria') {
    if (fileRef.current) { fileRef.current.dataset.tipo = tipo; fileRef.current.click() }
  }
  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    const tipo = (fileRef.current?.dataset.tipo as 'capa' | 'galeria') || 'galeria'
    if (file) upload(file, tipo)
    e.target.value = ''
  }

  return (
    <div className="space-y-7 py-2">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      {/* Capa */}
      <section className="space-y-2">
        <p className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Foto de capa <span className="font-normal">· opcional</span></p>
        {capa ? (
          <div className="relative rounded-2xl overflow-hidden aspect-video shadow-md" style={{ border: '1px solid var(--wiz-border)' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={capa.url} alt="Capa" className="w-full h-full object-cover" />
            <button onClick={() => remove(capa.id, 'capa')} aria-label="Remover capa"
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition-colors">
              <X size={14} />
            </button>
          </div>
        ) : (
          <button onClick={() => pick('capa')}
            className="w-full aspect-video rounded-2xl flex flex-col items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
            style={{ border: '1px solid var(--wiz-border)', background: 'var(--wiz-input-bg)', color: 'var(--wiz-muted)' }}>
            <ImagePlus size={24} strokeWidth={1.4} style={{ color: 'var(--wiz-rose)' }} />
            <span className="text-xs">Escolher a foto de capa</span>
          </button>
        )}
      </section>

      {/* Galeria — fotos como pequenas impressões */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>As memórias de vocês <span style={{ color: 'var(--wiz-rose)' }}>*</span></p>
          <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{galeria.length}/{limite}</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {galeria.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, scale: 0.9, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: i % 2 === 0 ? -1.6 : 1.6 }}
              whileHover={{ rotate: 0, scale: 1.04, zIndex: 5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative bg-white p-1.5 pb-4 rounded-sm shadow-md group"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt="" className="w-full aspect-square object-cover rounded-[2px]" />
              <button onClick={() => remove(f.id, 'galeria')} aria-label="Remover foto"
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <X size={12} />
              </button>
            </motion.div>
          ))}
          {galeria.length < limite && (
            <button onClick={() => pick('galeria')} disabled={uploading}
              className="aspect-square rounded-xl flex items-center justify-center transition-all hover:-translate-y-0.5 disabled:opacity-40"
              style={{ border: '1px solid var(--wiz-border)', background: 'var(--wiz-input-bg)', color: 'var(--wiz-rose)' }}>
              {uploading
                ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                : <Plus size={20} strokeWidth={1.6} />}
            </button>
          )}
        </div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-xs" style={{ color: 'var(--wiz-rose)' }}>
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </section>
    </div>
  )
}
