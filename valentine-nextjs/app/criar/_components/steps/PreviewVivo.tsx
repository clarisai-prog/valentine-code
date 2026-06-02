'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { UNIVERSOS } from '@/lib/universos/universos-dados'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  presenteId: string | null
  mode?: 'lateral' | 'modal'
  onClose?: () => void
}

interface FotoItem {
  id: string
  url: string
  tipo: string
}

function countdownText(dateStr: string): string | null {
  if (!dateStr) return null
  const target = new Date(`${dateStr}T00:00:00`)
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  if (isNaN(diff) || diff < 0) return null
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return 'Hoje! 🎉'
  if (days === 1) return 'Amanhã 🌅'
  return `${days} dias`
}

export default function PreviewVivo({ data, presenteId, mode = 'lateral' }: Props) {
  const [fotos, setFotos] = useState<FotoItem[]>([])
  const [showMobile, setShowMobile] = useState(false)
  // O countdown usa new Date() (tempo de render) — calcula só após montar para
  // não divergir entre servidor e client (mismatch de hidratação #418).
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!presenteId) return
    fetch(`/api/presentes/${presenteId}/fotos`)
      .then((r) => r.json())
      .then((json) => setFotos(json.fotos ?? []))
      .catch(() => {})
  }, [presenteId])

  const universoId = data.config_universo.universo_principal
  const universo = universoId ? UNIVERSOS[universoId] : null
  const universoNome = universo?.nome ?? ''
  const universoEmoji = universo?.emoji ?? '✨'
  const universoCor = universo?.paleta.botoes ?? '#c97a8e'

  const capa = fotos.find((f) => f.tipo === 'capa')
  const galeria = fotos.filter((f) => f.tipo === 'galeria')

  const playlistCount = data.playlist?.tipo === 'manual'
    ? data.playlist.musicas_manuais.length
    : data.playlist ? 1 : 0

  const cartaPreview = data.carta_abertura_texto
    ? data.carta_abertura_texto.split('\n').slice(0, 2).join(' ').substring(0, 80) + '...'
    : ''

  const countdown = mounted ? countdownText(data.data_entrega) : null

  const card = (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: 'var(--wiz-card)',
        boxShadow: '0 8px 40px rgba(201,122,142,0.15)',
        border: '1px solid var(--wiz-border)',
      }}
    >
      {/* Header */}
      <div className="p-4" style={{ background: `${universoCor}15` }}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">{universoEmoji}</span>
          <span className="text-xs font-medium" style={{ color: universoCor }}>
            {universoNome}
          </span>
        </div>
        <h3 className="font-bold text-lg" style={{ color: 'var(--wiz-text)' }}>
          {data.nome_destinatario || 'Destinatário'}
          {data.apelido_destinatario && (
            <span className="text-sm font-normal ml-1" style={{ color: 'var(--wiz-muted)' }}>
              ({data.apelido_destinatario})
            </span>
          )}
        </h3>
        {countdown && (
          <p className="text-xs mt-1 font-medium" style={{ color: universoCor }}>
            ⏳ {countdown}
          </p>
        )}
      </div>

      {/* Fotos grid */}
      <div className="p-4">
        {capa && (
          <div className="mb-2 rounded-xl overflow-hidden aspect-video">
            {/* eslint-disable-next-line @next/next/no-img-element -- preview interno (data/URL dinâmica); next/image não agrega aqui */}
            <img src={capa.url} alt="Capa" className="w-full h-full object-cover" />
          </div>
        )}
        {galeria.length > 0 && (
          <div className="grid grid-cols-3 gap-1">
            {galeria.slice(0, 9).map((f) => (
              <div key={f.id} className="aspect-square rounded-lg overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- preview interno (data/URL dinâmica); next/image não agrega aqui */}
                <img src={f.url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}
        {fotos.length === 0 && (
          <p className="text-xs text-center py-4" style={{ color: 'var(--wiz-muted)' }}>
            Suas fotos aparecerão aqui ✨
          </p>
        )}
      </div>

      {/* Playlist */}
      {playlistCount > 0 && (
        <div className="px-4 pb-2 flex items-center gap-2">
          <span>🎵</span>
          <span className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
            {playlistCount} {playlistCount === 1 ? 'música' : 'músicas'}
          </span>
        </div>
      )}

      {/* Carta preview */}
      {cartaPreview && (
        <div className="px-4 pb-3">
          <div
            className="rounded-xl p-3 text-xs italic"
            style={{ background: 'var(--wiz-ori-bg)', color: 'var(--wiz-muted)', lineHeight: 1.5 }}
          >
            “{cartaPreview}”
          </div>
        </div>
      )}

      {/* Badges */}
      <div className="px-4 pb-4 flex flex-wrap gap-1.5">
        {data.config_universo.universo_principal && (
          <span
            className="text-[10px] px-2 py-1 rounded-full font-medium"
            style={{ background: `${universoCor}18`, color: universoCor }}
          >
            {universoEmoji} {universoNome}
          </span>
        )}
        {galeria.length > 0 && (
          <span className="text-[10px] px-2 py-1 rounded-full bg-green-50 text-green-600">✓ Galeria</span>
        )}
        {playlistCount > 0 && (
          <span className="text-[10px] px-2 py-1 rounded-full bg-green-50 text-green-600">✓ Playlist</span>
        )}
        {data.carta_abertura_texto && (
          <span className="text-[10px] px-2 py-1 rounded-full bg-green-50 text-green-600">✓ Carta Abertura</span>
        )}
        {data.carta_final_texto && (
          <span className="text-[10px] px-2 py-1 rounded-full bg-green-50 text-green-600">✓ Carta Final</span>
        )}
      </div>
    </div>
  )

  if (mode === 'modal') {
    return (
      <>
        {/* Botão flutuante mobile */}
        <button
          onClick={() => setShowMobile(true)}
          className="fixed bottom-4 right-4 z-40 px-4 py-3 rounded-full text-sm font-medium shadow-lg flex items-center gap-2"
          style={{
            background: universoCor,
            color: '#fff',
            boxShadow: `0 4px 16px ${universoCor}40`,
          }}
        >
          👁 Ver preview
        </button>

        <AnimatePresence>
          {showMobile && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/40"
                onClick={() => setShowMobile(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 40, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="fixed inset-x-4 top-[10%] bottom-4 z-50 overflow-y-auto"
              >
                <div className="relative">
                  <button
                    onClick={() => setShowMobile(false)}
                    className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center text-sm"
                  >
                    ✕
                  </button>
                  {card}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </>
    )
  }

  // Lateral (desktop)
  return (
    <div className="sticky top-24">
      {card}
    </div>
  )
}
