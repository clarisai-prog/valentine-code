'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { apiFetch, ApiClientError } from '@/lib/apiClient'
import { fotoUrl } from '@/lib/infra/fotoUrl'
import ShareSheet from './ShareSheet'
import PersonalizarDrawer from './PersonalizarDrawer'

interface PresenteCardData {
  id: string
  hash: string
  nomeCriador: string
  nomeDestinatario: string
  universoPrincipal: string
  createdAt: string
  media: { photos: string[]; songs: { title: string; artist?: string; url: string }[] }
  accepted: boolean
  statusAtivo: boolean
  planoTipo: 1 | 2 | 3 | null
  expiraEm: string | null
  codigoProtecao: string | null
  fotoCapa: string | null
  totalFotos: number
  totalMusicas: number
}

interface Props {
  data: PresenteCardData
  onRefresh: () => void
}

const UNIVERSO_LABEL: Record<string, string> = {
  cinema: 'Cinema', viagem: 'Viagem', gamer: 'Gamer', musica: 'Música',
  futebol: 'Futebol', historias: 'Histórias', astros: 'Astros', pet: 'Pet',
  anime: 'Anime', evolucao: 'Evolução', fe: 'Fé', motores: 'Motores',
  agro: 'Agro', romantico: 'Romântico',
}

const UNIVERSO_CORES: Record<string, string> = {
  romantico: '#C97A8E', cinema: '#E4A853', viagem: '#7BB8E4',
  gamer: '#A67FE2', musica: '#E47BB8', futebol: '#7BE4A0',
  historias: '#D4A853', astros: '#8B7BE4', pet: '#E4B07B',
  anime: '#E47BA0', evolucao: '#7BE4C8', fe: '#E4D47B',
  motores: '#A0B0C0', agro: '#A0C078',
}

function getTimeline(statusAtivo: boolean, accepted: boolean): {
  label: string; icon: string; done: boolean; detail?: string
}[] {
  return [
    { label: 'Criado', icon: '✨', done: true },
    { label: 'Ativo', icon: '🔓', done: statusAtivo, detail: !statusAtivo ? 'Aguardando pagamento' : undefined },
    { label: accepted ? 'Aceitou!' : 'O Sim', icon: accepted ? '❤️' : '💭', done: accepted, detail: accepted ? 'Sim confirmado ✓' : 'Aguardando resposta' },
  ]
}

export default function PresenteCard({ data, onRefresh }: Props) {
  const [showShare, setShowShare] = useState(false)
  const [showPersonalizar, setShowPersonalizar] = useState(false)
  const [showCodigo, setShowCodigo] = useState(false)
  const [copied, setCopied] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [origin] = useState(() => typeof window === 'undefined' ? '' : window.location.origin)

  const url = `${origin}/p/${data.hash}`
  const timeline = getTimeline(data.statusAtivo, data.accepted)
  const temaColor = UNIVERSO_CORES[data.universoPrincipal] ?? '#C97A8E'
  const temaLabel = UNIVERSO_LABEL[data.universoPrincipal] ?? data.universoPrincipal

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  async function handleDelete() {
    if (!confirming) {
      setConfirming(true)
      window.setTimeout(() => setConfirming(false), 3500)
      return
    }
    setDeleting(true)
    try {
      await apiFetch(`/api/projects/${encodeURIComponent(data.hash)}`, { method: 'DELETE' })
      onRefresh()
    } catch (err) {
      alert((err as ApiClientError).message ?? 'Erro ao excluir')
    } finally {
      setDeleting(false)
      setConfirming(false)
    }
  }

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--wiz-card)',
          border: '1px solid var(--wiz-border)',
          boxShadow: data.accepted
            ? `0 4px 24px ${temaColor}25, 0 1px 4px rgba(0,0,0,0.04)`
            : '0 2px 16px rgba(0,0,0,0.05)',
        }}
      >
        {/* ── Header: porta-retrato ─────────────────────────────────────────── */}
        <div
          className="px-5 pt-5 pb-4 relative"
          style={{
            background: data.accepted
              ? `linear-gradient(135deg, ${temaColor}18 0%, var(--wiz-card) 60%)`
              : 'var(--wiz-card)',
          }}
        >
          {/* Confetti hearts quando aceita */}
          <AnimatePresence>
            {data.accepted && (
              <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
                {[...Array(6)].map((_, i) => (
                  <motion.span
                    key={i}
                    className="absolute text-sm select-none"
                    style={{ left: `${15 + i * 14}%`, top: '-5%' }}
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: ['0%', '120%'], opacity: [0, 1, 0] }}
                    transition={{ duration: 2 + i * 0.3, delay: i * 0.15, repeat: Infinity, repeatDelay: 4 }}
                  >
                    {['❤️', '🌹', '💕', '✨', '💖', '🌸'][i]}
                  </motion.span>
                ))}
              </div>
            )}
          </AnimatePresence>

          <div className="flex items-start gap-3">
            {/* Foto de capa */}
            {data.fotoCapa ? (
              <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 shadow-sm">
                <Image
                  src={fotoUrl(data.fotoCapa, { width: 112, quality: 75 })}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <div
                className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${temaColor}20`, border: `1.5px solid ${temaColor}30` }}
              >
                💌
              </div>
            )}

            <div className="flex-1 min-w-0">
              {/* Título emocional */}
              <h3
                className="font-bold leading-tight truncate"
                style={{ fontSize: 'clamp(1rem, 2.5vw, 1.15rem)', color: 'var(--wiz-text)' }}
              >
                <span style={{ fontFamily: 'Dancing Script, cursive', color: temaColor }}>{data.nomeCriador}</span>
                <span style={{ color: 'var(--wiz-muted)', fontSize: '0.85em', margin: '0 4px' }}>→</span>
                <span style={{ fontFamily: 'Dancing Script, cursive', color: temaColor }}>{data.nomeDestinatario}</span>
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
                Criado em {new Date(data.createdAt).toLocaleDateString('pt-BR')}
              </p>

              {/* Badge de status */}
              <div className="mt-2">
                {data.accepted ? (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: `${temaColor}25`, color: temaColor, border: `1px solid ${temaColor}40` }}
                  >
                    ❤️ Surpresa Aceita!
                  </span>
                ) : data.statusAtivo ? (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)', border: '1px solid var(--wiz-rose)' }}
                  >
                    ✨ Aguardando resposta
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--wiz-input-bg)', color: 'var(--wiz-muted)', border: '1px solid var(--wiz-border)' }}
                  >
                    📝 Rascunho
                  </span>
                )}
              </div>
            </div>

            {/* Delete */}
            <button
              onClick={handleDelete}
              disabled={deleting}
              aria-label={confirming ? 'Confirmar exclusão' : 'Excluir presente'}
              className="text-lg transition disabled:opacity-30 flex-shrink-0"
              style={{ color: confirming ? '#EF4444' : 'var(--wiz-border)' }}
            >
              {deleting ? '…' : confirming ? '!' : '×'}
            </button>
          </div>

          {/* Ações em pílula */}
          <div className="flex gap-2 mt-4 flex-wrap">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
              style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)', backgroundColor: 'var(--wiz-input-bg)' }}
            >
              👁️ Visualizar
            </a>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
              style={{
                borderColor: copied ? temaColor : 'var(--wiz-border)',
                color: copied ? temaColor : 'var(--wiz-muted)',
                backgroundColor: copied ? `${temaColor}10` : 'var(--wiz-input-bg)',
              }}
            >
              {copied ? '✓ Copiado!' : '🔗 Copiar link'}
            </button>
            <button
              onClick={() => data.statusAtivo && setShowPersonalizar(true)}
              disabled={!data.statusAtivo}
              title={!data.statusAtivo ? 'Finalize o pagamento para editar' : undefined}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80 disabled:opacity-40"
              style={{
                borderColor: 'var(--wiz-rose-light)',
                color: 'var(--wiz-rose-dark)',
                backgroundColor: 'var(--wiz-rose-light)',
              }}
            >
              🔄 Editar
            </button>
            <button
              onClick={() => setShowShare(true)}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: temaColor }}
            >
              ↗ Compartilhar
            </button>
          </div>
        </div>

        {/* ── Timeline horizontal ────────────────────────────────────────────── */}
        <div
          className="px-5 py-4 border-t"
          style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-input-bg)' }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--wiz-muted)' }}>
            Linha do tempo
          </p>
          <div className="relative flex items-start justify-between gap-1">
            {/* Linha conectora */}
            <div
              className="absolute top-4 left-4 right-4 h-0.5"
              style={{ backgroundColor: 'var(--wiz-border)' }}
            />
            {/* Linha de progresso */}
            <div
              className="absolute top-4 left-4 h-0.5 transition-all duration-700"
              style={{
                backgroundColor: temaColor,
                width: `${timeline.filter(t => t.done).length >= 3 ? 100 : timeline.filter(t => t.done).length >= 2 ? 50 : 0}%`,
                maxWidth: 'calc(100% - 32px)',
              }}
            />

            {timeline.map((step, i) => (
              <div key={i} className="relative flex flex-col items-center text-center flex-1 min-w-0">
                <div
                  className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 transition-all duration-300"
                  style={{
                    backgroundColor: step.done ? temaColor : 'var(--wiz-card)',
                    borderColor: step.done ? temaColor : 'var(--wiz-border)',
                    boxShadow: step.done ? `0 0 12px ${temaColor}40` : 'none',
                  }}
                >
                  <span style={{ filter: step.done ? 'none' : 'grayscale(1)', opacity: step.done ? 1 : 0.4 }}>
                    {step.icon}
                  </span>
                </div>
                <p
                  className="text-[10px] font-semibold mt-1.5 leading-tight"
                  style={{ color: step.done ? 'var(--wiz-text)' : 'var(--wiz-muted)' }}
                >
                  {step.label}
                </p>
                {step.detail && (
                  <p className="text-[9px] mt-0.5 leading-tight" style={{ color: step.done ? temaColor : 'var(--wiz-muted)', opacity: 0.8 }}>
                    {step.detail}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Dossiê do Sim ─────────────────────────────────────────────────── */}
        <div
          className="px-5 pt-4 pb-5"
          style={{
            background: `linear-gradient(180deg, var(--wiz-card) 0%, ${temaColor}08 100%)`,
          }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--wiz-muted)' }}>
            {data.accepted ? '📋 Dossiê do Sim' : '📋 Resumo'}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Tema */}
            <div
              className="rounded-xl px-3 py-2.5 flex items-center gap-2"
              style={{ backgroundColor: `${temaColor}12`, border: `1px solid ${temaColor}25` }}
            >
              <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: temaColor }} />
              <div className="min-w-0">
                <p className="text-[10px]" style={{ color: 'var(--wiz-muted)' }}>Tema</p>
                <p className="text-xs font-semibold truncate" style={{ color: 'var(--wiz-text)' }}>{temaLabel}</p>
              </div>
            </div>

            {/* Fotos */}
            <div
              className="rounded-xl px-3 py-2.5 flex items-center gap-2"
              style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
            >
              <span className="text-base flex-shrink-0">📷</span>
              <div>
                <p className="text-[10px]" style={{ color: 'var(--wiz-muted)' }}>Fotos</p>
                <p className="text-xs font-semibold" style={{ color: 'var(--wiz-text)' }}>
                  {data.totalFotos > 0 ? `${data.totalFotos} ${data.totalFotos === 1 ? 'foto' : 'fotos'}` : 'Nenhuma'}
                </p>
              </div>
            </div>

            {/* Músicas */}
            <div
              className="rounded-xl px-3 py-2.5 flex items-center gap-2"
              style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
            >
              <span className="text-base flex-shrink-0">🎵</span>
              <div>
                <p className="text-[10px]" style={{ color: 'var(--wiz-muted)' }}>Playlist</p>
                <p className="text-xs font-semibold" style={{ color: 'var(--wiz-text)' }}>
                  {data.totalMusicas > 0 ? `${data.totalMusicas} música${data.totalMusicas > 1 ? 's' : ''}` : 'Nenhuma'}
                </p>
              </div>
            </div>

            {/* Plano */}
            <div
              className="rounded-xl px-3 py-2.5 flex items-center gap-2"
              style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
            >
              <span className="text-base flex-shrink-0">⭐</span>
              <div>
                <p className="text-[10px]" style={{ color: 'var(--wiz-muted)' }}>Plano</p>
                <p className="text-xs font-semibold" style={{ color: 'var(--wiz-text)' }}>
                  {data.planoTipo ? ['', 'Ori', 'Ori+', 'Legado'][data.planoTipo] : 'Rascunho'}
                </p>
              </div>
            </div>
          </div>

          {/* Código de proteção */}
          {data.codigoProtecao && (
            <div className="mt-3">
              <button
                onClick={() => setShowCodigo(v => !v)}
                className="text-xs transition hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                🔑 {showCodigo ? 'Ocultar código de acesso' : 'Ver código de acesso'}
              </button>
              {showCodigo && (
                <p
                  className="mt-1.5 font-mono text-sm px-3 py-2 rounded-xl select-all"
                  style={{
                    backgroundColor: 'var(--wiz-input-bg)',
                    border: '1px solid var(--wiz-border)',
                    color: 'var(--wiz-text)',
                    letterSpacing: '0.12em',
                  }}
                >
                  {data.codigoProtecao}
                </p>
              )}
            </div>
          )}
        </div>
      </motion.article>

      {showPersonalizar && (
        <PersonalizarDrawer
          presenteId={data.id}
          nomeDestinatario={data.nomeDestinatario}
          onClose={() => setShowPersonalizar(false)}
          onSaved={onRefresh}
        />
      )}

      {showShare && (
        <ShareSheet
          url={url}
          recipientName={data.nomeDestinatario}
          onClose={() => setShowShare(false)}
        />
      )}
    </>
  )
}
