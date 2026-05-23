'use client'

import { useRef, useState, useEffect } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'

interface FotoItem { id: string; url: string }

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const APELIDOS_SUGERIDOS = [
  'Meu bem', 'Amor', 'Lindeza', 'Bebê', 'Mozão',
  'Meu anjo', 'Príncipe/Princesa', 'Vida',
]

const inputStyle = {
  backgroundColor: 'var(--wiz-input-bg)',
  borderColor: 'var(--wiz-border)',
  color: 'var(--wiz-text)',
}

function handleFocus(e: React.FocusEvent<HTMLTextAreaElement | HTMLInputElement>) {
  e.currentTarget.style.borderColor = 'var(--wiz-rose)'
}
function handleBlur(e: React.FocusEvent<HTMLTextAreaElement | HTMLInputElement>) {
  e.currentTarget.style.borderColor = 'var(--wiz-border)'
}

export default function Step3Memorias({ data, update, presenteId, onNext, onBack, onSaveDraft, saving }: Props) {
  const valid = data.textos_abertos.como_conheceram.trim().length > 0
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [capaFoto, setCapaFoto] = useState<FotoItem | null>(null)
  const [galeriaFotos, setGaleriaFotos] = useState<FotoItem[]>([])

  const planoLimiteGaleria = data.plano_tipo === 1 ? 5 : 12

  useEffect(() => {
    if (!presenteId) return
    fetch(`/api/presentes/${presenteId}/fotos`)
      .then((r) => r.json())
      .then((json) => {
        const fotos: Array<{ id: string; url_storage: string; tipo: string }> = json.fotos ?? []
        const capa = fotos.find((f) => f.tipo === 'capa')
        const galeria = fotos.filter((f) => f.tipo === 'galeria')
        if (capa) setCapaFoto({ id: capa.id, url: capa.url_storage })
        setGaleriaFotos(galeria.map((f) => ({ id: f.id, url: f.url_storage })))
      })
      .catch(() => {})
  }, [presenteId])

  async function uploadFoto(file: File, tipo: 'capa' | 'galeria') {
    if (!presenteId) return
    setUploading(true)
    setUploadError(null)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(`/api/presentes/${presenteId}/fotos?tipo=${tipo}`, {
        method: 'POST',
        body: form,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao enviar foto')
      const fotoItem: FotoItem = { id: json.foto.id, url: json.foto.url_storage }
      if (tipo === 'capa') {
        setCapaFoto(fotoItem)
      } else {
        setGaleriaFotos((prev) => [...prev, fotoItem])
      }
      update({ fotos_ids: [...data.fotos_ids, json.foto.id] })
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Erro ao enviar foto')
    } finally {
      setUploading(false)
    }
  }

  async function deleteFoto(fotoId: string, tipo: 'capa' | 'galeria') {
    if (!presenteId) return
    try {
      await fetch(`/api/presentes/${presenteId}/fotos?fotoId=${fotoId}`, { method: 'DELETE' })
    } catch { /* ignore */ }
    if (tipo === 'capa') setCapaFoto(null)
    else setGaleriaFotos((prev) => prev.filter((f) => f.id !== fotoId))
    update({ fotos_ids: data.fotos_ids.filter((id) => id !== fotoId) })
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, tipo: 'capa' | 'galeria') {
    Array.from(e.target.files ?? []).forEach((f) => uploadFoto(f, tipo))
    e.target.value = ''
  }

  function openGaleriaInput() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/jpeg,image/png,image/webp'
    input.multiple = true
    input.onchange = (e) => handleFileChange(e as unknown as React.ChangeEvent<HTMLInputElement>, 'galeria')
    input.click()
  }

  function toggleApelido(a: string) {
    const list = data.textos_abertos.apelidos ?? []
    const next = list.includes(a) ? list.filter((x) => x !== a) : [...list, a]
    update({ textos_abertos: { ...data.textos_abertos, apelidos: next } })
  }

  return (
    <WizardShell
      step={3}
      totalSteps={8}
      oriMessage="Cada memória que você compartilhar vai se transformar em magia na experiência. Conta tudo."
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      nextDisabled={!valid}
      saving={saving}
    >
      <h2
        className="font-display font-bold mb-6"
        style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
      >
        Memórias e{' '}
        <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
          fotos
        </span>
      </h2>

      <div className="space-y-6">

        {/* Como se conheceram */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            Como vocês se conheceram?{' '}
            <span style={{ color: 'var(--wiz-rose)', fontWeight: 700 }}>*</span>
          </label>
          <textarea
            rows={4}
            maxLength={1000}
            placeholder="Conta a história do início de tudo…"
            value={data.textos_abertos.como_conheceram}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, como_conheceram: e.target.value } })}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200 resize-none"
            style={inputStyle}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
          <p className="text-xs text-right mt-1" style={{ color: 'var(--wiz-muted)' }}>
            {data.textos_abertos.como_conheceram.length}/1000
          </p>
        </div>

        {/* Momento marcante */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            Momento mais marcante juntos{' '}
            <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <textarea
            rows={3}
            maxLength={600}
            placeholder="Uma viagem, uma conquista, um dia especial…"
            value={data.textos_abertos.momento_marcante ?? ''}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, momento_marcante: e.target.value } })}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200 resize-none"
            style={inputStyle}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </div>

        {/* O que ama */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            O que você mais ama nele(a)?{' '}
            <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <textarea
            rows={2}
            maxLength={400}
            placeholder="Qualidades, jeito de ser, sorrisos…"
            value={data.textos_abertos.ama_na_pessoa ?? ''}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, ama_na_pessoa: e.target.value } })}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200 resize-none"
            style={inputStyle}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </div>

        {/* O que torna diferente */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            O que torna esse relacionamento diferente?{' '}
            <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <textarea
            rows={2}
            maxLength={400}
            placeholder="O que é único entre vocês dois…"
            value={data.textos_abertos.torna_diferente ?? ''}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, torna_diferente: e.target.value } })}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200 resize-none"
            style={inputStyle}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </div>

        {/* Apelidos */}
        <div>
          <label className="block text-xs font-medium mb-2" style={{ color: 'var(--wiz-muted)' }}>
            Apelido carinhoso{' '}
            <span style={{ color: 'var(--wiz-muted)', fontWeight: 400 }}>(opcional)</span>
          </label>
          <input
            type="text"
            maxLength={60}
            placeholder="Digite qualquer apelido…"
            value={data.textos_abertos.apelido_personalizado ?? ''}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, apelido_personalizado: e.target.value } })}
            className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all duration-200 mb-2"
            style={inputStyle}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
          <div className="flex flex-wrap gap-2">
            {APELIDOS_SUGERIDOS.map((a) => {
              const selected = (data.textos_abertos.apelidos ?? []).includes(a)
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    update({ textos_abertos: { ...data.textos_abertos, apelido_personalizado: a } })
                    toggleApelido(a)
                  }}
                  className="px-3 py-2.5 rounded-full text-xs border transition-all duration-150 min-h-[44px]"
                  style={{
                    backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                    borderColor:     selected ? 'var(--wiz-rose)'       : 'var(--wiz-border)',
                    color:           selected ? 'var(--wiz-rose-dark)'  : 'var(--wiz-muted)',
                    fontWeight:      selected ? 600 : 400,
                  }}
                >
                  {a}
                </button>
              )
            })}
          </div>
        </div>

        {/* Upload de fotos */}
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}
          >
            Fotos
          </p>

          {/* Foto capa */}
          <div className="mb-4">
            <p className="text-xs mb-2" style={{ color: 'var(--wiz-muted)' }}>Foto de capa (1 foto)</p>
            {capaFoto ? (
              <div
                className="relative w-full aspect-video rounded-xl overflow-hidden"
                style={{ backgroundColor: 'var(--wiz-input-bg)' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={capaFoto.url} alt="Capa" className="w-full h-full object-cover" />
                <button
                  onClick={() => deleteFoto(capaFoto.id, 'capa')}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs transition-all duration-150"
                  style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.8)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.6)' }}
                >
                  ×
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading || !presenteId}
                className="w-full rounded-xl py-8 text-sm border-2 border-dashed transition-all duration-200 disabled:opacity-50"
                style={{
                  borderColor: 'var(--wiz-rose-light)',
                  color: 'var(--wiz-rose)',
                  backgroundColor: 'var(--wiz-input-bg)',
                }}
              >
                {uploading ? 'Enviando…' : '+ Adicionar foto de capa'}
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFileChange(e, 'capa')}
            />
          </div>

          {/* Galeria */}
          <div>
            <p className="text-xs mb-2" style={{ color: 'var(--wiz-muted)' }}>
              Galeria (até {planoLimiteGaleria} fotos)
            </p>

            {galeriaFotos.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {galeriaFotos.map((foto) => (
                  <div
                    key={foto.id}
                    className="relative aspect-square rounded-lg overflow-hidden"
                    style={{ backgroundColor: 'var(--wiz-input-bg)' }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={foto.url} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => deleteFoto(foto.id, 'galeria')}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs transition-all duration-150"
                      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.8)' }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.6)' }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {galeriaFotos.length < planoLimiteGaleria && (
              <button
                onClick={openGaleriaInput}
                disabled={uploading || !presenteId}
                className="w-full rounded-xl py-5 text-sm border-2 border-dashed transition-all duration-200 disabled:opacity-50"
                style={{
                  borderColor: 'var(--wiz-rose-light)',
                  color: 'var(--wiz-rose)',
                  backgroundColor: 'var(--wiz-input-bg)',
                }}
              >
                {uploading ? 'Enviando…' : `+ Adicionar fotos (${galeriaFotos.length}/${planoLimiteGaleria})`}
              </button>
            )}
          </div>

          {!presenteId && (
            <p className="text-xs mt-2" style={{ color: 'var(--wiz-gold)' }}>
              Conclua a etapa 1 primeiro para habilitar o upload.
            </p>
          )}
          {uploadError && (
            <p className="text-xs text-red-500 mt-2">{uploadError}</p>
          )}
        </div>

        {/* Layout galeria */}
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}
          >
            Layout das fotos na experiência
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(['cartoes', 'stories'] as const).map((layout) => {
              const selected = data.layout_galeria === layout
              return (
                <button
                  key={layout}
                  onClick={() => update({ layout_galeria: layout })}
                  className="rounded-xl py-3 text-sm font-medium border transition-all duration-150"
                  style={{
                    backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                    borderColor:     selected ? 'var(--wiz-rose)'       : 'var(--wiz-border)',
                    color:           selected ? 'var(--wiz-rose-dark)'  : 'var(--wiz-muted)',
                    fontWeight:      selected ? 600 : 400,
                  }}
                >
                  {layout === 'cartoes' ? '🃏 Cartões' : '📱 Stories'}
                </button>
              )
            })}
          </div>
        </div>

      </div>
    </WizardShell>
  )
}
