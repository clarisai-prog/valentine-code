'use client'

import { useState, useEffect } from 'react'
import { Lock, Zap, MessageCircle, ChevronDown } from 'lucide-react'

interface CheckoutTrustFooterProps {
  planName?: string
  planPrice?: number
  paymentMethod?: 'pix' | 'card'
  variant?: 'full' | 'minimal'
}

const TRUST_ITEMS = [
  {
    icon: Lock,
    title: 'Pagamento 100% seguro',
    sub: 'Processado via Mercado Pago',
  },
  {
    icon: Zap,
    title: 'Acesso imediato',
    sub: 'Link pronto em 1 minuto',
  },
  {
    icon: MessageCircle,
    title: 'Suporte humano',
    sub: 'WhatsApp — resposta rápida',
  },
]

const LINK_COLUMNS = [
  {
    title: 'Sobre o Ori',
    links: ['Como funciona', 'Planos e preços', 'Universos temáticos', 'Depoimentos'],
  },
  {
    title: 'Ajuda',
    links: ['Perguntas frequentes', 'Falar no WhatsApp', 'Política de privacidade', 'Termos de uso'],
  },
  {
    title: 'Pagamento',
    links: ['Pix — aprovação imediata', 'Cartão de crédito', 'Garantia 7 dias', 'Reembolso'],
  },
  {
    title: 'Siga o Ori',
    links: ['Instagram', 'TikTok', 'Pinterest'],
  },
]

// SVG logos inline — sem dependência de imagens externas
function PixLogo() {
  return (
    <svg width="44" height="20" viewBox="0 0 44 20" fill="none" aria-label="Pix">
      <rect width="44" height="20" rx="4" fill="#32BCAD" />
      <text x="8" y="14" fontSize="10" fontWeight="700" fill="#fff" fontFamily="sans-serif">PIX</text>
    </svg>
  )
}

function MercadoPagoLogo() {
  return (
    <svg width="80" height="20" viewBox="0 0 80 20" fill="none" aria-label="Mercado Pago">
      <rect width="80" height="20" rx="4" fill="#009EE3" />
      <text x="6" y="14" fontSize="8" fontWeight="700" fill="#fff" fontFamily="sans-serif">MERCADO PAGO</text>
    </svg>
  )
}

function CardBadge({ label, color }: { label: string; color: string }) {
  return (
    <span
      className="inline-flex items-center justify-center px-2 py-1 rounded text-white text-[9px] font-bold tracking-wider"
      style={{ backgroundColor: color, minWidth: 44, height: 20 }}
    >
      {label}
    </span>
  )
}

export default function CheckoutTrustFooter({
  planName,
  planPrice,
  paymentMethod,
  variant = 'full',
}: CheckoutTrustFooterProps) {
  const [mounted, setMounted] = useState(false)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [openCol, setOpenCol] = useState<number | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  // ── Trust Bar ────────────────────────────────────────────
  const trustBar = (
    <div
      className="w-full py-4 px-4"
      style={{ backgroundColor: 'var(--wiz-input-bg)', borderTop: '1px solid var(--wiz-border)' }}
    >
      <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
        {TRUST_ITEMS.map(({ icon: Icon, title, sub }) => (
          <div key={title} className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: 'var(--wiz-rose-light)' }}
            >
              <Icon size={15} strokeWidth={2} style={{ color: 'var(--wiz-rose)' }} />
            </div>
            <div>
              <p className="text-xs font-semibold leading-tight" style={{ color: 'var(--wiz-text)' }}>
                {title}
              </p>
              <p className="text-[10px] leading-tight" style={{ color: 'var(--wiz-muted)' }}>
                {sub}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  if (variant === 'minimal') {
    return (
      <div className="mt-2">
        {trustBar}
        <div
          className="py-3 text-center text-[10px]"
          style={{ color: 'var(--wiz-muted)', borderTop: '1px solid var(--wiz-border)' }}
        >
          © 2026 Espaço AmOri · Feito com ♡ e um toque de magia.
        </div>
      </div>
    )
  }

  // ── Full variant ─────────────────────────────────────────
  return (
    <div className="mt-8 -mx-0 rounded-b-2xl overflow-hidden" style={{ borderTop: '1px solid var(--wiz-border)' }}>
      {/* 1. Trust Bar */}
      {trustBar}

      {/* 2. Selos de pagamento */}
      <div
        className="px-6 py-5 space-y-3"
        style={{ backgroundColor: 'var(--wiz-bg)', borderTop: '1px solid var(--wiz-border)' }}
      >
        <div className="flex flex-wrap items-center gap-2 justify-center">
          <PixLogo />
          <MercadoPagoLogo />
          <CardBadge label="VISA" color="#1A1F71" />
          <CardBadge label="MASTER" color="#EB001B" />
          <CardBadge label="AMEX" color="#007BC1" />
          <CardBadge label="ELO" color="#00A4E0" />
          <CardBadge label="HIPER" color="#FF5000" />
        </div>

        <p className="text-[10px] text-center leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
          Seus dados protegidos com criptografia SSL · Processado via Mercado Pago
        </p>

        {/* Badge Ori */}
        <div className="flex justify-center">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor: 'var(--wiz-rose-light)',
              border: '1px solid var(--wiz-rose)',
              color: 'var(--wiz-rose-dark)',
            }}
          >
            🔒 Ambiente seguro ✦ Ori protege
          </span>
        </div>

        {planName && planPrice && (
          <p className="text-[10px] text-center" style={{ color: 'var(--wiz-muted)' }}>
            Plano {planName} · R$ {planPrice.toFixed(2)} ·{' '}
            {paymentMethod === 'pix' ? 'PIX — aprovação imediata' : 'Cartão de crédito'}
          </p>
        )}
      </div>

      {/* 3. Newsletter */}
      <div
        className="px-6 py-6 text-center space-y-3"
        style={{ backgroundColor: 'var(--wiz-card)', borderTop: '1px solid var(--wiz-border)' }}
      >
        <p className="font-display text-base font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>
          ✦ Receba inspiração do Ori
        </p>
        <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
          Dicas de presentes, datas especiais e surpresas para quem você ama.
        </p>

        {mounted && !subscribed && (
          <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm mx-auto">
            <input
              type="email"
              aria-label="Seu e-mail"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-xl px-3 py-2 text-sm border outline-none"
              style={{
                backgroundColor: 'var(--wiz-input-bg)',
                borderColor: 'var(--wiz-border)',
                color: 'var(--wiz-text)',
              }}
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition"
              style={{ backgroundColor: 'var(--wiz-rose)' }}
            >
              Assinar
            </button>
          </form>
        )}

        {subscribed && (
          <p className="text-sm font-medium" style={{ color: 'var(--wiz-rose)' }}>
            ♡ Obrigada! O Ori ficou feliz.
          </p>
        )}
      </div>

      {/* 4. Links institucionais */}
      <div
        className="px-6 py-6"
        style={{ backgroundColor: 'var(--wiz-bg)', borderTop: '1px solid var(--wiz-border)' }}
      >
        {/* Desktop: 4 colunas */}
        <div className="hidden sm:grid grid-cols-4 gap-6">
          {LINK_COLUMNS.map(({ title, links }) => (
            <div key={title} className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
                {title}
              </p>
              {links.map((link) => (
                <p
                  key={link}
                  className="text-xs cursor-pointer hover:underline transition-opacity hover:opacity-80"
                  style={{ color: 'var(--wiz-text)' }}
                >
                  {link}
                </p>
              ))}
            </div>
          ))}
        </div>

        {/* Mobile: accordion */}
        <div className="sm:hidden space-y-1">
          {LINK_COLUMNS.map(({ title, links }, idx) => (
            <div key={title} style={{ borderBottom: '1px solid var(--wiz-border)' }}>
              <button
                onClick={() => setOpenCol(openCol === idx ? null : idx)}
                className="w-full flex items-center justify-between py-3 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--wiz-muted)' }}
              >
                {title}
                <ChevronDown
                  size={14}
                  style={{
                    transform: openCol === idx ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                    color: 'var(--wiz-muted)',
                  }}
                />
              </button>
              {openCol === idx && (
                <div className="pb-3 space-y-2 pl-1">
                  {links.map((link) => (
                    <p key={link} className="text-xs" style={{ color: 'var(--wiz-text)' }}>
                      {link}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 5. Copyright */}
      <div
        className="px-6 py-4 text-center text-[10px]"
        style={{
          backgroundColor: 'var(--wiz-input-bg)',
          borderTop: '1px solid var(--wiz-border)',
          color: 'var(--wiz-muted)',
        }}
      >
        © 2026 Espaço AmOri. Todos os direitos reservados. · Feito com ♡ e um toque de magia.
      </div>
    </div>
  )
}
