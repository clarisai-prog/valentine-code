'use client'

import { useState } from 'react'
import Image from 'next/image'
import { apiFetch, ApiClientError } from '@/lib/apiClient'
import { fotoUrl } from '@/lib/fotoUrl'
import ShareSheet from './ShareSheet'
import PersonalizarDrawer from './PersonalizarDrawer'
import PreviewEntregavelModal from './PreviewEntregavelModal'

interface PresenteCardData {
  id: string
  hash: string
  nomeCriador: string
  nomeDestinatario: string
  universoPrincipal: string
  createdAt: string
  media: { photos: string[]; songs: { title: string; artist?: string; url: string }[] }
  accepted: boolean
  // Onda A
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

const UNIVERSO_EMOJI: Record<string, string> = {
  cinema: '🎬', viagem: '✈️', gamer: '🎮', musica: '🎵', futebol: '⚽',
  historias: '📖', astros: '🌟', pet: '🐾', anime: '🎌', evolucao: '✨',
  fe: '🙏', motores: '🏎️', agro: '🌾', romantico: '💌',
}

const PLANO_LABEL: Record<number, string> = { 1: 'Ori', 2: 'Ori+', 3: 'Legado' }

function getStatus(statusAtivo: boolean, expiraEm: string | null) {
  if (!statusAtivo) return 'rascunho' as const
  if (expiraEm && new Date(expiraEm) < new Date()) return 'expirado' as const
  return 'ativo' as const
}

function formatExpiracao(planoTipo: number | null, expiraEm: string | null): string | null {
  if (!planoTipo) return null
  if (planoTipo === 2) return 'Permanente'
  if (!expiraEm) return null
  const dias = Math.ceil((new Date(expiraEm).getTime() - Date.now()) / 86_400_000)
  if (dias < 0) return 'Expirado'
  if (dias <= 30) return `Expira em ${dias} dias`
  return `Expira em ${new Date(expiraEm).toLocaleDateString('pt-BR')}`
}

export default function PresenteCard({ data, onRefresh }: Props) {
  const [showShare, setShowShare] = useState(false)
  const [showPersonalizar, setShowPersonalizar] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [showCodigo, setShowCodigo] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const [origin] = useState(() => (typeof window === 'undefined' ? '' : window.location.origin))
  const url = `${origin}/p/${data.hash}`

  const status = getStatus(data.statusAtivo, data.expiraEm)
  const expiraLabel = formatExpiracao(data.planoTipo, data.expiraEm)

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

  const statusStyle = {
    ativo:    { bg: 'var(--wiz-rose)',      text: '#fff' },
    rascunho: { bg: 'var(--wiz-border)',    text: 'var(--wiz-muted)' },
    expirado: { bg: '#FEE2E2',              text: '#DC2626' },
  }[status]

  return (
    <>
      <article
        className="rounded-2xl p-6 flex flex-col gap-4"
        style={{
          backgroundColor: 'var(--wiz-card)',
          border: '1px solid var(--wiz-border)',
          boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
        }}
      >
        {/* Header */}
        <header className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3 min-w-0">
            {/* Foto de capa ou emoji */}
            {data.fotoCapa ? (
              <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
                <Image
                  src={fotoUrl(data.fotoCapa, { width: 112, quality: 75 })}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : (
              <span className="text-3xl flex-shrink-0 mt-0.5" aria-hidden>
                {UNIVERSO_EMOJI[data.universoPrincipal] ?? '💌'}
              </span>
            )}

            <div className="min-w-0">
              <h3 className="font-semibold truncate" style={{ color: 'var(--wiz-text)' }}>
                {data.nomeCriador} → {data.nomeDestinatario}
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
                Criado em {new Date(data.createdAt).toLocaleDateString('pt-BR')}
              </p>
              {/* Linha plano + expiração */}
              {data.planoTipo && (
                <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
                  Plano: <span style={{ color: 'var(--wiz-rose-dark)', fontWeight: 500 }}>
                    {PLANO_LABEL[data.planoTipo]}
                  </span>
                  {expiraLabel && <> · {expiraLabel}</>}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Status badge */}
            <span
              className="text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}
            >
              {status === 'ativo' ? 'Ativo' : status === 'expirado' ? 'Expirado' : 'Rascunho'}
            </span>
            <button
              onClick={handleDelete}
              disabled={deleting}
              aria-label={confirming ? 'Confirmar exclusão' : 'Excluir presente'}
              className="text-xl transition disabled:opacity-30"
              style={{ color: confirming ? '#EF4444' : 'var(--wiz-border)' }}
            >
              {deleting ? '…' : confirming ? '!' : '×'}
            </button>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Resposta" value={data.accepted ? 'Aceitou ✓' : 'Aguardando'} highlight={data.accepted} />
          <Stat
            label="Universo"
            value={(data.universoPrincipal[0]?.toUpperCase() ?? '') + data.universoPrincipal.slice(1)}
          />
        </div>

        {/* Contador de mídia */}
        {(data.totalFotos > 0 || data.totalMusicas > 0) && (
          <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
            {data.totalFotos > 0 && `📷 ${data.totalFotos} ${data.totalFotos === 1 ? 'foto' : 'fotos'}`}
            {data.totalFotos > 0 && data.totalMusicas > 0 && '  ·  '}
            {data.totalMusicas > 0 && `🎵 ${data.totalMusicas} ${data.totalMusicas === 1 ? 'música' : 'músicas'}`}
          </p>
        )}

        {/* Código de proteção expandível */}
        {data.codigoProtecao && (
          <div>
            <button
              onClick={() => setShowCodigo((v) => !v)}
              className="text-xs transition hover:opacity-70"
              style={{ color: 'var(--wiz-muted)' }}
            >
              🔑 {showCodigo ? 'Ocultar código' : 'Ver código de proteção'}
            </button>
            {showCodigo && (
              <p
                className="mt-1.5 font-mono text-sm px-3 py-2 rounded-xl select-all"
                style={{
                  backgroundColor: 'var(--wiz-input-bg)',
                  border: '1px solid var(--wiz-border)',
                  color: 'var(--wiz-text)',
                  letterSpacing: '0.1em',
                }}
              >
                {data.codigoProtecao}
              </p>
            )}
          </div>
        )}

        {/* Preview das telas */}
        <button
          onClick={() => setShowPreview(true)}
          className="text-xs text-left transition hover:opacity-70"
          style={{ color: 'var(--wiz-rose-dark)' }}
        >
          👁 Ver o que {data.nomeDestinatario} vai receber →
        </button>

        {/* Ações */}
        <div className="flex gap-2">
          <a
            href={`/p/${data.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center text-sm rounded-xl py-2.5 border transition hover:opacity-80"
            style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
          >
            Ver
          </a>
          <button
            onClick={() => status === 'ativo' && setShowPersonalizar(true)}
            disabled={status !== 'ativo'}
            title={status !== 'ativo' ? 'Finalize o pagamento para personalizar' : undefined}
            className="flex-1 text-sm rounded-xl py-2.5 border transition hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              borderColor: 'var(--wiz-rose-light)',
              color: 'var(--wiz-rose-dark)',
              backgroundColor: 'var(--wiz-rose-light)',
            }}
          >
            Personalizar
          </button>
          <button
            onClick={() => setShowShare(true)}
            className="flex-1 text-sm rounded-xl py-2.5 text-white transition hover:-translate-y-0.5"
            style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 12px rgba(201,122,142,0.30)' }}
          >
            Compartilhar
          </button>
        </div>
      </article>

      {showPreview && (
        <PreviewEntregavelModal
          nomeDestinatario={data.nomeDestinatario}
          universoPrincipal={data.universoPrincipal}
          totalFotos={data.totalFotos}
          totalMusicas={data.totalMusicas}
          accepted={data.accepted}
          hash={data.hash}
          onClose={() => setShowPreview(false)}
        />
      )}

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

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className="rounded-xl px-3 py-2"
      style={{
        backgroundColor: highlight ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
        border: `1px solid ${highlight ? 'var(--wiz-rose)' : 'var(--wiz-border)'}`,
      }}
    >
      <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{label}</p>
      <p className="text-sm font-semibold mt-0.5" style={{ color: highlight ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>
        {value}
      </p>
    </div>
  )
}
