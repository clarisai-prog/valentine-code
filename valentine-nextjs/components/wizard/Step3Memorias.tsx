'use client'

import { useRef, useState } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { cn } from '@/lib/utils'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onNext: () => void
  onBack: () => void
  saving?: boolean
}

const APELIDOS_SUGERIDOS = [
  'Meu bem', 'Amor', 'Lindeza', 'Bebê', 'Mozão',
  'Meu anjo', 'Principe/Princesa', 'Vida',
]

export default function Step3Memorias({ data, update, presenteId, onNext, onBack, saving }: Props) {
  const valid = data.textos_abertos.como_conheceram.trim().length > 0
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [fotoCapaUrl, setFotoCapaUrl] = useState<string | null>(null)

  const planoLimiteGaleria = data.plano_tipo === 1 ? 5 : 12

  function toggleApelido(a: string) {
    const list = data.textos_abertos.apelidos ?? []
    const next = list.includes(a) ? list.filter((x) => x !== a) : [...list, a]
    update({ textos_abertos: { ...data.textos_abertos, apelidos: next } })
  }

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
      if (tipo === 'capa') setFotoCapaUrl(json.foto?.url_storage ?? null)
      update({ fotos_ids: [...data.fotos_ids, json.foto?.id] })
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Erro ao enviar foto')
    } finally {
      setUploading(false)
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, tipo: 'capa' | 'galeria') {
    const files = Array.from(e.target.files ?? [])
    files.forEach((f) => uploadFoto(f, tipo))
    e.target.value = ''
  }

  return (
    <WizardShell
      step={3}
      totalSteps={6}
      oriMessage="Cada memória que você compartilhar vai se transformar em magia na experiência. Conta tudo."
      onNext={onNext}
      onBack={onBack}
      nextDisabled={!valid}
      saving={saving}
    >
      <h2 className="text-xl font-bold text-white mb-6">Memórias e fotos</h2>

      <div className="space-y-6">
        {/* Como se conheceram */}
        <div>
          <label className="block text-sm text-white/60 mb-1">
            Como vocês se conheceram? *
          </label>
          <textarea
            rows={4}
            maxLength={1000}
            placeholder="Conta a história do início de tudo…"
            value={data.textos_abertos.como_conheceram}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, como_conheceram: e.target.value } })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition resize-none"
          />
          <p className="text-xs text-white/30 text-right mt-1">
            {data.textos_abertos.como_conheceram.length}/1000
          </p>
        </div>

        {/* Momento marcante */}
        <div>
          <label className="block text-sm text-white/60 mb-1">
            Momento mais marcante juntos{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <textarea
            rows={3}
            maxLength={600}
            placeholder="Uma viagem, uma conquista, um dia especial…"
            value={data.textos_abertos.momento_marcante ?? ''}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, momento_marcante: e.target.value } })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition resize-none"
          />
        </div>

        {/* O que ama */}
        <div>
          <label className="block text-sm text-white/60 mb-1">
            O que você mais ama nele(a)?{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <textarea
            rows={2}
            maxLength={400}
            placeholder="Qualidades, jeito de ser, sorrisos…"
            value={data.textos_abertos.ama_na_pessoa ?? ''}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, ama_na_pessoa: e.target.value } })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition resize-none"
          />
        </div>

        {/* O que torna diferente */}
        <div>
          <label className="block text-sm text-white/60 mb-1">
            O que torna esse relacionamento diferente?{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <textarea
            rows={2}
            maxLength={400}
            placeholder="O que é único entre vocês dois…"
            value={data.textos_abertos.torna_diferente ?? ''}
            onChange={(e) => update({ textos_abertos: { ...data.textos_abertos, torna_diferente: e.target.value } })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition resize-none"
          />
        </div>

        {/* Apelidos */}
        <div>
          <label className="block text-sm text-white/60 mb-2">
            Apelidos carinhosos{' '}
            <span className="text-white/30">(opcional)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {APELIDOS_SUGERIDOS.map((a) => (
              <button
                key={a}
                onClick={() => toggleApelido(a)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm transition',
                  (data.textos_abertos.apelidos ?? []).includes(a)
                    ? 'bg-pink-500 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                )}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* Upload de fotos */}
        <div>
          <p className="text-sm text-white/60 mb-3">Fotos</p>

          {/* Foto capa */}
          <div className="mb-3">
            <p className="text-xs text-white/40 mb-2">Foto de capa (1 foto)</p>
            {fotoCapaUrl ? (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fotoCapaUrl} alt="Capa" className="w-full h-full object-cover" />
                <button
                  onClick={() => setFotoCapaUrl(null)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white text-xs flex items-center justify-center"
                >
                  ×
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading || !presenteId}
                className="w-full border-2 border-dashed border-white/10 rounded-xl py-8 text-white/30 text-sm hover:border-white/20 transition disabled:opacity-50"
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
            <p className="text-xs text-white/40 mb-2">
              Galeria (até {planoLimiteGaleria} fotos)
            </p>
            <button
              onClick={() => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = 'image/jpeg,image/png,image/webp'
                input.multiple = true
                input.onchange = (e) => handleFileChange(e as unknown as React.ChangeEvent<HTMLInputElement>, 'galeria')
                input.click()
              }}
              disabled={uploading || !presenteId}
              className="w-full border-2 border-dashed border-white/10 rounded-xl py-6 text-white/30 text-sm hover:border-white/20 transition disabled:opacity-50"
            >
              {uploading ? 'Enviando…' : `+ Adicionar fotos (${data.fotos_ids.length} enviadas)`}
            </button>
          </div>

          {!presenteId && (
            <p className="text-xs text-amber-400/70 mt-2">
              Conclua a etapa 1 primeiro para habilitar o upload.
            </p>
          )}
          {uploadError && (
            <p className="text-xs text-red-400 mt-2">{uploadError}</p>
          )}
        </div>

        {/* Layout galeria */}
        <div>
          <p className="text-sm text-white/60 mb-2">Layout das fotos na experiência</p>
          <div className="grid grid-cols-2 gap-2">
            {(['cartoes', 'stories'] as const).map((layout) => (
              <button
                key={layout}
                onClick={() => update({ layout_galeria: layout })}
                className={cn(
                  'rounded-xl py-3 text-sm font-medium transition',
                  data.layout_galeria === layout
                    ? 'bg-pink-500 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                )}
              >
                {layout === 'cartoes' ? '🃏 Cartões' : '📱 Stories'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </WizardShell>
  )
}
