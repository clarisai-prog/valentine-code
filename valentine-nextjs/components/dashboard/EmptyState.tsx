'use client'

import Link from 'next/link'
import TildaIcon from '@/components/ui/TildaIcon'
import { ArrowRight, Sparkles, Unlock, Heart, Eye, Link as LinkIcon, Pencil, Share2, ImageIcon, Music } from 'lucide-react'

export default function EmptyState() {
  return (
    <div className="flex flex-col gap-6">
      {/* ── Empty State Principal ── */}
      <div
        className="rounded-2xl border flex flex-col md:flex-row items-center gap-8 md:gap-12 px-6 md:px-12 py-10 md:py-14"
        style={{ backgroundColor: 'var(--wiz-card)', borderColor: 'var(--wiz-border)' }}
      >
        {/* Ilustração */}
        <div className="flex-shrink-0 relative">
          <div
            className="w-40 h-40 md:w-48 md:h-48 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--wiz-rose-light)' }}
          >
            <TildaIcon name="loveenvelope" size={80} className="text-rose-400" />
          </div>
          <div
            className="absolute -top-1 -right-2 w-5 h-5 rounded-full opacity-40"
            style={{ backgroundColor: 'var(--wiz-rose)' }}
          />
          <div
            className="absolute bottom-3 -left-3 w-3 h-3 rounded-full opacity-30"
            style={{ backgroundColor: 'var(--wiz-rose)' }}
          />
        </div>

        {/* Texto */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4">
          <div>
            <h2
              className="font-display font-semibold leading-tight"
              style={{ fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)', color: 'var(--wiz-text)' }}
            >
              Seu primeiro presente começa aqui
            </h2>
            <p className="text-sm mt-2 leading-relaxed max-w-sm" style={{ color: 'var(--wiz-muted)' }}>
              Crie uma experiência única e surpreenda quem você ama com fotos, músicas e uma carta escrita do coração.
            </p>
          </div>

          <Link
            href="/criar"
            className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            style={{
              backgroundColor: 'var(--wiz-rose)',
              boxShadow: '0 4px 16px rgba(201,122,142,0.30)',
            }}
          >
            Criar minha primeira experiência
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              <ArrowRight size={16} />
            </span>
          </Link>

          <p className="text-xs" style={{ color: 'var(--wiz-border)' }}>
            Leva menos de 5 minutos · Sem cartão de crédito para começar
          </p>
        </div>
      </div>

      {/* ── Preview / Ghost Cards ── */}
      <div className="flex flex-col gap-4">
        <p
          className="text-[10px] font-semibold uppercase tracking-widest px-1"
          style={{ color: 'var(--wiz-muted)' }}
        >
          Visualização do Ateliê
        </p>

        {/* Ghost Card 1 — com timeline */}
        <GhostCard />
        <GhostCard accepted />
      </div>
    </div>
  )
}

function GhostCard({ accepted = false }: { accepted?: boolean }) {
  return (
    <div
      className="rounded-2xl overflow-hidden opacity-60 select-none pointer-events-none"
      style={{
        backgroundColor: 'var(--wiz-card)',
        border: '1px dashed var(--wiz-border)',
      }}
    >
      {/* Header ghost */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start gap-3">
          <div
            className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center"
            style={{ backgroundColor: 'var(--wiz-rose-light)', opacity: 0.5 }}
          >
            <TildaIcon name="loveenvelope" size={28} className="text-rose-300" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="h-5 w-40 rounded animate-pulse mb-1.5" style={{ backgroundColor: 'var(--wiz-border)' }} />
            <div className="h-3 w-24 rounded animate-pulse" style={{ backgroundColor: 'var(--wiz-border)', opacity: 0.6 }} />
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: accepted ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                color: accepted ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                border: `1px solid ${accepted ? 'var(--wiz-rose)' : 'var(--wiz-border)'}`,
              }}
            >
              {accepted ? <><Heart size={12} fill="currentColor" /> Surpresa Aceita!</> : <><Sparkles size={12} /> Aguardando resposta</>}
            </div>
          </div>
        </div>

        {/* Ações ghost */}
        <div className="flex gap-2 mt-4 flex-wrap">
          {[
            { icon: <Eye size={13} />, label: 'Visualizar' },
            { icon: <LinkIcon size={13} />, label: 'Copiar link' },
            { icon: <Pencil size={12} />, label: 'Editar' },
            { icon: <Share2 size={12} />, label: 'Compartilhar' },
          ].map((a, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border"
              style={{
                borderColor: 'var(--wiz-border)',
                color: 'var(--wiz-muted)',
                backgroundColor: 'var(--wiz-input-bg)',
                opacity: 0.7,
              }}
            >
              {a.icon} {a.label}
            </span>
          ))}
        </div>
      </div>

      {/* Timeline ghost */}
      <div
        className="px-5 py-4 border-t"
        style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-input-bg)', opacity: 0.5 }}
      >
        <div className="relative flex items-start justify-between gap-1">
          <div className="absolute top-4 left-4 right-4 h-0.5" style={{ backgroundColor: 'var(--wiz-border)' }} />
          <div
            className="absolute top-4 left-4 h-0.5"
            style={{
              backgroundColor: 'var(--wiz-rose)',
              width: accepted ? '100%' : '50%',
              maxWidth: 'calc(100% - 32px)',
            }}
          />
          {[
            { Icon: Sparkles, label: 'Criado', done: true },
            { Icon: Unlock, label: 'Ativo', done: true },
            { Icon: Heart, label: accepted ? 'Aceitou!' : 'O Sim', done: accepted },
          ].map((step, i) => (
            <div key={i} className="relative flex flex-col items-center text-center flex-1 min-w-0">
              <div
                className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2"
                style={{
                  backgroundColor: step.done ? 'var(--wiz-rose)' : 'var(--wiz-card)',
                  borderColor: step.done ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                }}
              >
                <step.Icon size={14} className={step.done ? 'text-white' : 'text-gray-300'} fill={step.done && step.label.includes('Aceitou') ? 'currentColor' : 'none'} />
              </div>
              <p className="text-[10px] font-semibold mt-1.5 leading-tight" style={{ color: step.done ? 'var(--wiz-text)' : 'var(--wiz-muted)' }}>{step.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Resumo ghost */}
      <div className="px-5 pt-4 pb-5" style={{ opacity: 0.4 }}>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { icon: <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--wiz-rose)' }} />, label: 'Tema', value: 'Romântico' },
            { icon: <ImageIcon size={16} strokeWidth={1.8} className="flex-shrink-0" style={{ color: 'var(--wiz-muted)' }} />, label: 'Fotos', value: '0 fotos' },
            { icon: <Music size={16} strokeWidth={1.8} className="flex-shrink-0" style={{ color: 'var(--wiz-muted)' }} />, label: 'Playlist', value: '0 músicas' },
            { icon: <TildaIcon name="ringring" size={16} className="flex-shrink-0" style={{ color: 'var(--wiz-muted)' }} />, label: 'Plano', value: 'Ori' },
          ].map((item, i) => (
            <div
              key={i}
              className="rounded-xl px-3 py-2.5 flex items-center gap-2"
              style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
            >
              {item.icon}
              <div>
                <p className="text-[10px]" style={{ color: 'var(--wiz-muted)' }}>{item.label}</p>
                <p className="text-xs font-semibold" style={{ color: 'var(--wiz-text)' }}>{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
