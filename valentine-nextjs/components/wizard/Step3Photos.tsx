'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { WizardData } from '@/hooks/useWizard'
import { useUpload } from '@/hooks/useUpload'
import WizardShell from './WizardShell'

interface Props {
  data: WizardData
  update: (p: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

const MAX_PHOTOS = 12

export default function Step3Photos({ data, update, onNext, onBack }: Props) {
  const { upload, uploading, progress, error } = useUpload()
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList | null) {
    if (!files) return
    const newPhotos = [...data.photos]
    const newMsgs = [...data.photoMessages]

    for (const file of Array.from(files)) {
      if (newPhotos.length >= MAX_PHOTOS) break
      const result = await upload(file)
      if (result) {
        newPhotos.push(result.url)
        newMsgs.push('')
      }
    }
    update({ photos: newPhotos, photoMessages: newMsgs })
  }

  function removePhoto(i: number) {
    update({
      photos: data.photos.filter((_, idx) => idx !== i),
      photoMessages: data.photoMessages.filter((_, idx) => idx !== i),
    })
  }

  function updateMsg(i: number, val: string) {
    const msgs = [...data.photoMessages]
    msgs[i] = val
    update({ photoMessages: msgs })
  }

  return (
    <WizardShell
      step={3} totalSteps={6}
      title="Adicione fotos"
      subtitle={`Aparecem como cards viráveis. Opcional — máx. ${MAX_PHOTOS}, 10MB cada.`}
      onBack={onBack}
      onNext={onNext}
      nextLabel={data.photos.length > 0 ? 'Continuar →' : 'Pular esta etapa →'}
    >
      <div className="flex flex-col gap-4">
        <div
          className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-pink-400 transition focus-within:border-pink-400"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
          aria-label="Selecionar fotos"
          aria-busy={uploading}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(e) => { handleFiles(e.target.files); e.target.value = '' }}
          />
          <div className="text-4xl mb-2" aria-hidden>{uploading ? '⏳' : '📁'}</div>
          <p className="text-white/50 text-sm">
            {uploading ? `Enviando... ${progress}%` : `Arraste ou clique (até ${MAX_PHOTOS} fotos)`}
          </p>
          {error && (
            <p role="alert" className="text-red-400 text-xs mt-2">
              {error}
            </p>
          )}
        </div>

        {data.photos.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {data.photos.map((url, i) => (
              <div key={`${url}-${i}`} className="flex flex-col gap-2">
                <div className="relative aspect-square rounded-xl overflow-hidden">
                  <Image
                    src={url}
                    alt={`Pré-visualização ${i + 1}`}
                    width={300}
                    height={300}
                    sizes="50vw"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    aria-label={`Remover foto ${i + 1}`}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-6 h-6 text-xs hover:bg-red-500 transition"
                  >
                    ×
                  </button>
                </div>
                <input
                  type="text"
                  className="text-xs bg-white/10 border border-white/10 rounded-lg px-2 py-1 text-white placeholder-white/30 focus:outline-none focus:border-pink-400"
                  placeholder="Legenda (opcional)"
                  maxLength={200}
                  value={data.photoMessages[i] ?? ''}
                  onChange={(e) => updateMsg(i, e.target.value)}
                  aria-label={`Legenda da foto ${i + 1}`}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </WizardShell>
  )
}
