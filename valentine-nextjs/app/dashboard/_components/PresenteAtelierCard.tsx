'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { apiFetch, ApiClientError } from '@/lib/apiClient'
import { fotoUrl } from '@/lib/infra/fotoUrl'
import TildaIcon from '@/components/ui/TildaIcon'
import ShareSheet from './ShareSheet'
import PersonalizarDrawer from './PersonalizarDrawer'
import PagamentoDrawer from './PagamentoDrawer'
import {
  Sparkles, Unlock, Heart, Eye, Link as LinkIcon, Check,
  Pencil, Share2, Trash2, Lock, Music, ImageIcon, ArrowUpRight,
  Timer, CreditCard, History, ClipboardCheck, Download,
} from 'lucide-react'

type SkyTheme = 'noite' | 'espaco' | 'creme' | 'rose'
const SKY_THEME_OPTIONS: { key: SkyTheme; label: string; dot: string }[] = [
  { key: 'noite', label: 'Noite', dot: '#2E2B5E' },
  { key: 'espaco', label: 'Espaço', dot: '#0a0b14' },
  { key: 'creme', label: 'Papel', dot: '#EFE7D7' },
  { key: 'rose', label: 'Rosé', dot: '#D18A9E' },
]
const PRINT_FORMAT_OPTIONS: { key: string; label: string }[] = [
  { key: 'a4', label: 'A4' },
  { key: 'a3', label: 'A3' },
  { key: 'poster', label: 'Pôster' },
  { key: 'quadrado', label: 'Quadrado' },
]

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
  dataEntrega: string | null
  marcaZeroData: string | null
  pagamentoId: string | null
  addonJornada: boolean
  addonCeuEstelar: boolean
  addonMomentoFinal: boolean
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

function getTimeline(statusAtivo: boolean, accepted: boolean) {
  return [
    { label: 'Criado', Icon: Sparkles, done: true, detail: 'Ideia registrada' },
    { label: 'Ativo', Icon: Unlock, done: statusAtivo, detail: !statusAtivo ? 'Aguardando pagamento' : 'Pronto para enviar' },
    { label: accepted ? 'Aceitou!' : 'O Sim', Icon: Heart, done: accepted, detail: accepted ? 'Sim confirmado' : 'Aguardando resposta' },
  ]
}

function Countdown({ targetDate }: { targetDate: string }) {
  const [remaining, setRemaining] = useState(() => getRemaining(targetDate))

  useEffect(() => {
    const id = setInterval(() => setRemaining(getRemaining(targetDate)), 60_000)
    return () => clearInterval(id)
  }, [targetDate])

  const { days, hours, urgent } = remaining
  if (days < 0) return null

  return (
    <div
      className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
      style={{
        backgroundColor: urgent ? '#FEE2E2' : 'var(--wiz-rose-light)',
        color: urgent ? '#DC2626' : 'var(--wiz-rose-dark)',
        border: `1px solid ${urgent ? '#FECACA' : 'var(--wiz-rose)'}`,
      }}
    >
      <Timer size={12} />
      {days > 0 ? `${days}d ` : ''}{hours}h restantes
    </div>
  )
}

function getRemaining(targetDate: string) {
  const now = new Date()
  const target = new Date(targetDate)
  const diffMs = target.getTime() - now.getTime()
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  return { days, hours, urgent: days <= 2 && diffMs > 0 }
}

export default function PresenteAtelierCard({ data, onRefresh }: Props) {
  const [showShare, setShowShare] = useState(false)
  const [showPersonalizar, setShowPersonalizar] = useState(false)
  const [ceuLoading, setCeuLoading] = useState(false)
  const [ceuStar, setCeuStar] = useState<string | null>(null)
  const [ceuMoon, setCeuMoon] = useState<string | null>(null)
  const [ceuError, setCeuError] = useState<string | null>(null)
  const [ceuTheme, setCeuTheme] = useState<SkyTheme>('noite')
  const [showDownload, setShowDownload] = useState(false)

  // Gera/atualiza o mapa do céu — salva no banco; a experiência lê de lá.
  // force=1 regenera mesmo em cache (necessário ao trocar de tema).
  async function gerarCeu(opts?: { force?: boolean; theme?: SkyTheme }) {
    const theme = opts?.theme ?? ceuTheme
    setCeuLoading(true)
    setCeuError(null)
    try {
      const res = await apiFetch<{ starUrl: string | null; moonUrl: string | null }>(
        `/api/mapa-estrelas?presente_id=${data.id}&theme=${theme}${opts?.force ? '&force=1' : ''}`,
        { timeoutMs: 35000 },
      )
      setCeuStar(res.starUrl ?? null)
      setCeuMoon(res.moonUrl ?? null)
      if (!res.starUrl) setCeuError('Não foi possível gerar o céu agora. Tente de novo.')
    } catch (err) {
      setCeuError(err instanceof ApiClientError ? err.message : 'Erro ao gerar o céu.')
    } finally {
      setCeuLoading(false)
    }
  }

  function trocarTema(t: SkyTheme) {
    setCeuTheme(t)
    if (ceuStar) void gerarCeu({ force: true, theme: t }) // regera no novo tema se já existe
  }
  const [showPagamento, setShowPagamento] = useState(false)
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
      await apiFetch(`/api/presentes/${encodeURIComponent(data.id)}`, { method: 'DELETE' })
      onRefresh()
    } catch (err) {
      alert((err as ApiClientError).message ?? 'Erro ao excluir')
    } finally {
      setDeleting(false)
      setConfirming(false)
    }
  }

  const doneCount = timeline.filter(t => t.done).length
  const progressWidth = doneCount >= 3 ? 100 : doneCount >= 2 ? 50 : 0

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
        {/* ── Header ─────────────────────────────────────────── */}
        <div
          className="px-5 pt-5 pb-4 relative"
          style={{
            background: data.accepted
              ? `linear-gradient(135deg, ${temaColor}18 0%, var(--wiz-card) 60%)`
              : 'var(--wiz-card)',
          }}
        >
          {/* Sutil glow quando aceita */}
          <AnimatePresence>
            {data.accepted && (
              <motion.div
                className="absolute inset-0 pointer-events-none"
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  background: `radial-gradient(circle at 80% 20%, ${temaColor}20 0%, transparent 60%)`,
                }}
              />
            )}
          </AnimatePresence>

          <div className="flex items-start gap-3 relative z-10">
            {/* Foto de capa ou ícone Tilda */}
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
                className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center"
                style={{ backgroundColor: `${temaColor}20`, border: `1.5px solid ${temaColor}30` }}
              >
                <TildaIcon name="loveenvelope" size={28} className="text-rose-400" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              {/* Título emocional */}
              <h3
                className="font-bold leading-tight truncate"
                style={{ fontSize: 'clamp(1rem, 2.5vw, 1.15rem)', color: 'var(--wiz-text)' }}
              >
                <span style={{ fontFamily: 'Dancing Script, cursive', color: temaColor }}>{data.nomeCriador}</span>
                <ArrowUpRight size={14} className="inline mx-1 opacity-40" style={{ color: 'var(--wiz-muted)' }} />
                <span style={{ fontFamily: 'Dancing Script, cursive', color: temaColor }}>{data.nomeDestinatario}</span>
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>
                Criado em {new Date(data.createdAt).toLocaleDateString('pt-BR')}
              </p>

              {/* Badge de status */}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {data.accepted ? (
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: `${temaColor}25`, color: temaColor, border: `1px solid ${temaColor}40` }}
                  >
                    <Heart size={12} fill="currentColor" />
                    Surpresa Aceita!
                  </span>
                ) : data.statusAtivo ? (
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)', border: '1px solid var(--wiz-rose)' }}
                  >
                    <Sparkles size={12} />
                    Aguardando resposta
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--wiz-input-bg)', color: 'var(--wiz-muted)', border: '1px solid var(--wiz-border)' }}
                  >
                    <Pencil size={11} />
                    Rascunho
                  </span>
                )}
                {/* Cronômetro de contagem regressiva */}
                {!data.statusAtivo && (data.dataEntrega || data.marcaZeroData) && (
                  <Countdown targetDate={data.dataEntrega || data.marcaZeroData || ''} />
                )}
              </div>
            </div>

            {/* Delete */}
            <button
              onClick={handleDelete}
              disabled={deleting}
              aria-label={confirming ? 'Confirmar exclusão' : 'Excluir presente'}
              className="flex items-center justify-center w-8 h-8 rounded-lg text-sm transition disabled:opacity-30 flex-shrink-0 hover:bg-red-50"
              style={{ color: confirming ? '#EF4444' : 'var(--wiz-border)' }}
              title={confirming ? 'Clique novamente para confirmar' : 'Excluir'}
            >
              {deleting ? (
                <span className="animate-pulse">…</span>
              ) : confirming ? (
                <Trash2 size={16} className="text-red-500" />
              ) : (
                <span className="text-lg leading-none">×</span>
              )}
            </button>
          </div>

          {/* Ações em pílula */}
          {/* Banner de pagamento quando não está ativo */}
          {!data.statusAtivo && (
            <div
              className="mt-3 p-3 rounded-xl flex items-center gap-3"
              style={{
                backgroundColor: 'var(--wiz-rose-light)',
                border: '1px solid var(--wiz-rose)',
              }}
            >
              <TildaIcon name="present" size={24} className="text-rose-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>
                  Presente aguardando ativação
                </p>
                <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                  Finalize o pagamento para liberar o link e enviar a surpresa
                </p>
              </div>
              <button
                onClick={() => setShowPagamento(true)}
                className="flex-shrink-0 px-4 py-2 rounded-xl text-xs font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: 'var(--wiz-rose)' }}
              >
                Ativar
              </button>
            </div>
          )}

          <div className="flex gap-2 mt-4 flex-wrap relative z-10">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
              style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)', backgroundColor: 'var(--wiz-input-bg)' }}
            >
              <Eye size={13} />
              Visualizar
            </a>
            <a
              href={`/dashboard/revisar/${data.id}`}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
              style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)', backgroundColor: 'var(--wiz-input-bg)' }}
            >
              <ClipboardCheck size={13} />
              Revisar
            </a>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
              style={{
                borderColor: copied ? temaColor : 'var(--wiz-border)',
                color: copied ? temaColor : 'var(--wiz-muted)',
                backgroundColor: copied ? `${temaColor}10` : 'var(--wiz-input-bg)',
              }}
            >
              {copied ? <Check size={13} /> : <LinkIcon size={13} />}
              {copied ? 'Copiado!' : 'Copiar link'}
            </button>
            <button
              onClick={() => data.statusAtivo && setShowPersonalizar(true)}
              disabled={!data.statusAtivo}
              title={!data.statusAtivo ? 'Finalize o pagamento para editar' : undefined}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80 disabled:opacity-40"
              style={{
                borderColor: 'var(--wiz-rose-light)',
                color: 'var(--wiz-rose-dark)',
                backgroundColor: 'var(--wiz-rose-light)',
              }}
            >
              <Pencil size={12} />
              Editar
            </button>
            <button
              onClick={() => setShowShare(true)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: temaColor }}
            >
              <Share2 size={12} />
              Compartilhar
            </button>
            {data.statusAtivo && data.pagamentoId && (
              <a
                href={`/comprovante/${data.pagamentoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
                style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)', backgroundColor: 'var(--wiz-input-bg)' }}
              >
                <CreditCard size={12} />
                Comprovante
              </a>
            )}
            <button
              onClick={() => setShowPagamento(true)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
              style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)', backgroundColor: 'var(--wiz-input-bg)' }}
            >
              <History size={12} />
              Pagamento
            </button>
          </div>
        </div>

        {/* ── Céu Estelar (add-on) ─────────────────────────────── */}
        {data.addonCeuEstelar && (
          <div className="px-5 py-4 border-t" style={{ borderColor: 'var(--wiz-border)' }}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--wiz-muted)' }}>
                Céu Estelar
              </p>
              <button
                onClick={() => gerarCeu({ force: true })}
                disabled={ceuLoading}
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: temaColor }}
              >
                <Sparkles size={12} />
                {ceuLoading ? 'Gerando…' : ceuStar ? 'Atualizar meu céu' : 'Gerar meu céu'}
              </button>
            </div>

            {/* Seletor de tema (assado no mapa salvo) */}
            <div className="flex items-center gap-2 mb-3">
              {SKY_THEME_OPTIONS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => trocarTema(t.key)}
                  disabled={ceuLoading}
                  title={t.label}
                  aria-label={`Tema ${t.label}`}
                  aria-pressed={ceuTheme === t.key}
                  className="w-6 h-6 rounded-full border-2 transition disabled:opacity-50"
                  style={{
                    backgroundColor: t.dot,
                    borderColor: ceuTheme === t.key ? temaColor : 'var(--wiz-border)',
                    transform: ceuTheme === t.key ? 'scale(1.12)' : 'scale(1)',
                  }}
                />
              ))}
              <span className="text-[10px] ml-1" style={{ color: 'var(--wiz-muted)' }}>
                {SKY_THEME_OPTIONS.find((t) => t.key === ceuTheme)?.label}
              </span>
            </div>

            {ceuError && <p className="text-xs mb-2" style={{ color: '#C94A4A' }}>{ceuError}</p>}
            {ceuStar ? (
              <div className="flex gap-3 items-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ceuStar} alt="Mapa das estrelas" className="flex-1 rounded-xl" style={{ maxWidth: 220 }} />
                {ceuMoon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ceuMoon} alt="Fase da lua" className="w-20 rounded-lg" />
                )}
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
                Gere o mapa do céu da noite em que tudo começou — ele aparece dentro do presente.
              </p>
            )}

            {/* Download para impressão (PDF vetor / PNG 300dpi) */}
            <button
              onClick={() => setShowDownload((v) => !v)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition hover:opacity-80"
              style={{ color: temaColor }}
            >
              <Download size={13} />
              Baixar para imprimir
            </button>
            {showDownload && (
              <div className="mt-2 rounded-xl p-3 space-y-2" style={{ backgroundColor: 'var(--wiz-bg)', border: '1px solid var(--wiz-border)' }}>
                <p className="text-[10px]" style={{ color: 'var(--wiz-muted)' }}>
                  Tema <strong>{SKY_THEME_OPTIONS.find((t) => t.key === ceuTheme)?.label}</strong> · alta resolução (300dpi)
                </p>
                {PRINT_FORMAT_OPTIONS.map((f) => (
                  <div key={f.key} className="flex items-center justify-between gap-2">
                    <span className="text-xs" style={{ color: 'var(--wiz-text)' }}>{f.label}</span>
                    <span className="flex gap-2">
                      <a
                        href={`/api/mapa-estrelas/export?presente_id=${data.id}&format=${f.key}&type=pdf&theme=${ceuTheme}`}
                        className="text-[11px] px-2.5 py-1 rounded-full font-semibold transition hover:opacity-90"
                        style={{ backgroundColor: temaColor, color: '#fff' }}
                      >PDF</a>
                      <a
                        href={`/api/mapa-estrelas/export?presente_id=${data.id}&format=${f.key}&type=png&theme=${ceuTheme}`}
                        className="text-[11px] px-2.5 py-1 rounded-full font-semibold transition hover:opacity-90"
                        style={{ border: `1px solid ${temaColor}`, color: temaColor }}
                      >PNG</a>
                    </span>
                  </div>
                ))}
                <p className="text-[10px] pt-1" style={{ color: 'var(--wiz-muted)' }}>
                  Dica: para imprimir gastando menos tinta, escolha o tema <strong>Papel</strong>.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── Timeline horizontal ─────────────────────────────── */}
        <div
          className="px-5 py-4 border-t"
          style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-input-bg)' }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--wiz-muted)' }}>
            Linha do tempo
          </p>
          <div className="relative flex items-start justify-between gap-1">
            {/* Linha conectora */}
            <div
              className="absolute top-4 left-4 right-4 h-0.5"
              style={{ backgroundColor: 'var(--wiz-border)' }}
            />
            {/* Linha de progresso */}
            <motion.div
              className="absolute top-4 left-4 h-0.5"
              initial={{ width: 0 }}
              animate={{ width: `${progressWidth}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{
                backgroundColor: temaColor,
                maxWidth: 'calc(100% - 32px)',
              }}
            />

            {timeline.map((step, i) => {
              const Icon = step.Icon
              return (
                <div key={i} className="relative flex flex-col items-center text-center flex-1 min-w-0">
                  <div
                    className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300"
                    style={{
                      backgroundColor: step.done ? temaColor : 'var(--wiz-card)',
                      borderColor: step.done ? temaColor : 'var(--wiz-border)',
                      boxShadow: step.done ? `0 0 12px ${temaColor}40` : 'none',
                    }}
                  >
                    <Icon
                      size={14}
                      className={`transition-all duration-300 ${step.done ? 'text-white' : 'text-gray-400'}`}
                      fill={step.done && step.label.includes('Aceitou') ? 'currentColor' : 'none'}
                    />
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
              )
            })}
          </div>
        </div>

        {/* ── Resumo ─────────────────────────────────────────── */}
        <div
          className="px-5 pt-4 pb-5"
          style={{
            background: `linear-gradient(180deg, var(--wiz-card) 0%, ${temaColor}08 100%)`,
          }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--wiz-muted)' }}>
            {data.accepted ? 'Dossiê do Sim' : 'Resumo'}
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
              <ImageIcon size={16} strokeWidth={1.8} className="flex-shrink-0" style={{ color: 'var(--wiz-muted)' }} />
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
              <Music size={16} strokeWidth={1.8} className="flex-shrink-0" style={{ color: 'var(--wiz-muted)' }} />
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
              <TildaIcon name="ringring" size={16} className="flex-shrink-0" style={{ color: 'var(--wiz-muted)' }} />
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
                className="inline-flex items-center gap-1.5 text-xs transition hover:opacity-70"
                style={{ color: 'var(--wiz-muted)' }}
              >
                <Lock size={12} />
                {showCodigo ? 'Ocultar código de acesso' : 'Ver código de acesso'}
              </button>
              <AnimatePresence>
                {showCodigo && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-1.5 font-mono text-sm px-3 py-2 rounded-xl select-all overflow-hidden"
                    style={{
                      backgroundColor: 'var(--wiz-input-bg)',
                      border: '1px solid var(--wiz-border)',
                      color: 'var(--wiz-text)',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {data.codigoProtecao}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.article>

      {showPagamento && (
        <PagamentoDrawer
          presenteId={data.id}
          planoTipo={data.planoTipo}
          nomeDestinatario={data.nomeDestinatario}
          onClose={() => setShowPagamento(false)}
          onPaid={() => { onRefresh(); setShowPagamento(false); }}
          initialAprovado={data.statusAtivo}
          addonJornada={data.addonJornada}
          addonCeuEstelar={data.addonCeuEstelar}
          addonMomentoFinal={data.addonMomentoFinal}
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
