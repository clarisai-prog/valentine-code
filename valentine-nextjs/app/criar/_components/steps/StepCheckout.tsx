'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import WizardShell from '@/app/criar/_components/WizardShell'
import { TOTAL_STEPS } from '@/app/criar/_hooks/useWizard'
import type { WizardData } from '@/app/criar/_hooks/useWizard'
import { PLANO_PRECOS, PLANO_NOMES, ADDON_PRECOS, PLANO_INCLUI_ADDONS } from '@/lib/presente/presenteConfig'
import { useOriReacoes } from '@/hooks/useOriReacoes'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

type Metodo = 'pix' | 'cartao'

interface PixData {
  qr_code: string
  qr_code_text: string
  transacao_id: string
  expiresAt?: string
}

interface ConfirmacaoData {
  link_hash: string
  codigo_protecao: string
  transacao_id: string
}

export default function StepCheckout({ data, presenteId, onBack, onSaveDraft, saving }: Props) {
  const [metodo, setMetodo] = useState<Metodo>('pix')
  const [customerName, setCustomerName] = useState('')
  const [taxId, setTaxId] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pixData, setPixData] = useState<PixData | null>(null)
  const [confirmacao, setConfirmacao] = useState<ConfirmacaoData | null>(null)
  const [copiado, setCopiado] = useState<'link' | 'codigo' | 'pix' | null>(null)
  const [codigoRevelado, setCodigoRevelado] = useState(false)
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [descontoAplicado, setDescontoAplicado] = useState<number | null>(null)
  const [cupomAplicadoMsg, setCupomAplicadoMsg] = useState<string | null>(null)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterOk, setNewsletterOk] = useState(false)

  const oriMsg = useOriReacoes('checkout', data.momento_tipo)

  // ── Resumo ────────────────────────────────────────────────────────────────
  const base = PLANO_PRECOS[data.plano_tipo] ?? PLANO_PRECOS[2]
  const inclusos = PLANO_INCLUI_ADDONS[data.plano_tipo] ?? []

  const extras: { label: string; valor: number }[] = []
  if (data.addon_jornada && !inclusos.includes('jornada'))
    extras.push({ label: 'Jornada Jogável', valor: ADDON_PRECOS.jornada })
  if (data.addon_ceu_estelar && !inclusos.includes('ceu_estelar'))
    extras.push({ label: 'Céu Estelar', valor: ADDON_PRECOS.ceu_estelar })
  if (data.addon_momento_final && !inclusos.includes('momento_final'))
    extras.push({ label: 'Momento Final', valor: ADDON_PRECOS.momento_final })

  const totalExtras = extras.reduce((s, e) => s + e.valor, 0)
  const total = base + totalExtras

  // ── Pagamento ───────────────────────────────────────────────────────────
  async function iniciarPagamento() {
    if (!presenteId) return
    setLoading(true)
    setError(null)
    try {
      const body: Record<string, unknown> = {
        presenteId,
        planoTipo: data.plano_tipo,
        addJornada: data.addon_jornada,
        addCeuEstelar: data.addon_ceu_estelar,
        addMomentoFinal: data.addon_momento_final,
        metodo,
        customerName: customerName.trim(),
        taxId: taxId.replace(/\D/g, ''),
      }
      if (cupomCodigo.trim()) body.cupomCodigo = cupomCodigo.trim().toUpperCase()
      if (metodo === 'cartao') {
        // TODO: integrar PagBank.js para tokenizar o cartão no browser
        // e enviar apenas `cardId` ao invés de dados raw.
        // Por segurança, o backend rejeita dados raw de cartão.
        throw new Error('Pagamento com cartão requer tokenização via PagBank.js (cardId).')
      }

      const res = await fetch('/api/pagbank/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao iniciar pagamento')

      // Captura desconto retornado pelo backend
      if (json.descontoBrl > 0) {
        setDescontoAplicado(json.descontoBrl)
        setCupomAplicadoMsg(`Cupom ${json.cupomCodigo ?? cupomCodigo} aplicado — desconto de R$ ${json.descontoBrl}`)
      }

      if (metodo === 'pix' && json.pixQrCodeUrl) {
        setPixData({
          qr_code: json.pixQrCodeUrl,
          qr_code_text: json.pixCopyPaste,
          transacao_id: json.orderId,
          expiresAt: json.expiresAt,
        })
        pollPagamento(json.orderId)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }

  async function buscarConfirmacao(transacaoId: string): Promise<ConfirmacaoData | null> {
    try {
      const res = await fetch(`/api/pagbank/order/${transacaoId}`)
      const json = await res.json()
      if (json.link_hash && json.codigo_protecao) {
        return {
          link_hash: json.link_hash,
          codigo_protecao: json.codigo_protecao,
          transacao_id: transacaoId,
        }
      }
    } catch { /* ignore */ }
    return null
  }

  useEffect(() => {
    if (!pixData) return
    const cleanup = pollPagamento(pixData.transacao_id)
    return cleanup
  }, [pixData])

  function pollPagamento(transacaoId: string) {
    let tentativas = 0
    const timer = setInterval(async () => {
      tentativas++
      if (tentativas > 60) { clearInterval(timer); return }
      const conf = await buscarConfirmacao(transacaoId)
      if (conf) {
        clearInterval(timer)
        setConfirmacao(conf)
      }
    }, 5000)
    return () => clearInterval(timer)
  }

  function copiar(texto: string, tipo: 'link' | 'codigo' | 'pix') {
    navigator.clipboard.writeText(texto).then(() => {
      setCopiado(tipo)
      setTimeout(() => setCopiado(null), 2000)
    })
  }

  const origemBase = typeof window !== 'undefined' ? window.location.origin : ''

  // ── Fase: confirmação ───────────────────────────────────────────────────
  if (confirmacao) {
    const linkPublico = `${origemBase}/p/${confirmacao.link_hash}`
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="wizard-theme min-h-screen flex flex-col items-center justify-center px-4 pb-32"
        style={{ backgroundColor: 'var(--wiz-bg)' }}
      >
        <div className="w-full max-w-xl text-center space-y-6">
          <div className="text-6xl">🎉</div>
          <div>
            <h1
              className="font-display font-bold mb-2"
              style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: 'var(--wiz-text)' }}
            >
              Acho que alguém vai lembrar desse momento{' '}
              <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
                para sempre
              </span>
            </h1>
            <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
              Ori enviou o link e o código por e-mail. Aqui estão:
            </p>
          </div>

          {/* Link */}
          <div
            className="rounded-2xl p-5 space-y-2 text-left"
            style={{
              backgroundColor: 'var(--wiz-card)',
              border: '1px solid var(--wiz-border)',
              boxShadow: '0 4px 24px rgba(201,122,142,0.10)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
              Seu link
            </p>
            <p className="font-mono text-sm break-all" style={{ color: 'var(--wiz-text)' }}>{linkPublico}</p>
            <button
              onClick={() => copiar(linkPublico, 'link')}
              className="text-xs transition"
              style={{ color: 'var(--wiz-rose)' }}
            >
              {copiado === 'link' ? '✓ Copiado!' : 'Copiar link'}
            </button>
          </div>

          {/* Código */}
          <div
            className="rounded-2xl p-5 space-y-2"
            style={{
              backgroundColor: 'var(--wiz-card)',
              border: '1px solid var(--wiz-border)',
              boxShadow: '0 4px 24px rgba(201,122,142,0.10)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
              Código de acesso
            </p>
            <p className="font-mono text-xl tracking-widest" style={{ color: 'var(--wiz-text)' }}>
              {codigoRevelado ? confirmacao.codigo_protecao : '● ● ● ● ● ● ● ●'}
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setCodigoRevelado(!codigoRevelado)}
                className="text-xs transition"
                style={{ color: 'var(--wiz-muted)' }}
              >
                {codigoRevelado ? 'Ocultar' : 'Revelar'}
              </button>
              {codigoRevelado && (
                <button
                  onClick={() => copiar(confirmacao.codigo_protecao, 'codigo')}
                  className="text-xs transition"
                  style={{ color: 'var(--wiz-rose)' }}
                >
                  {copiado === 'codigo' ? '✓ Copiado!' : 'Copiar código'}
                </button>
              )}
            </div>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
            Envie o link e o código <strong>separadamente</strong> para manter a surpresa.
          </p>

          <a
            href="/dashboard"
            className="block w-full text-center rounded-xl py-3 font-semibold transition hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--wiz-rose)',
              color: '#FFFFFF',
              boxShadow: '0 4px 16px rgba(201,122,142,0.35)',
            }}
          >
            Ir para o painel →
          </a>

          {/* ── Footer profissional ── */}
          <div className="mt-10 pt-8 border-t" style={{ borderColor: 'var(--wiz-border)' }}>
            {/* Newsletter */}
            <div className="text-center space-y-3 mb-8">
              <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
                Receba ofertas e cupons especiais
              </p>
              {newsletterOk ? (
                <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>✓ Inscrição confirmada!</p>
              ) : (
                <div className="flex gap-2 max-w-sm mx-auto"
                >
                  <input
                    type="email"
                    placeholder="seu@email.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none"
                    style={{
                      backgroundColor: 'var(--wiz-input-bg)',
                      borderColor: 'var(--wiz-border)',
                      color: 'var(--wiz-text)',
                    }}
                  />
                  <button
                    onClick={() => { if (newsletterEmail.includes('@')) setNewsletterOk(true) }}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium transition"
                    style={{
                      backgroundColor: 'var(--wiz-rose)',
                      color: '#FFFFFF',
                    }}
                  >
                    Inscrever
                  </button>
                </div>
              )}
            </div>

            {/* Social */}
            <div className="flex justify-center gap-4 mb-6"
            >
              {[
                { label: 'Instagram', href: 'https://instagram.com/espacoamori' },
                { label: 'TikTok', href: 'https://tiktok.com/@espacoamori' },
                { label: 'YouTube', href: 'https://youtube.com/@espacoamori' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium transition hover:opacity-70"
                  style={{ color: 'var(--wiz-muted)' }}
                >
                  {s.label}
                </a>
              ))}
            </div>

            {/* Links de suporte e legal */}
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 mb-4"
            >
              <a href="/ajuda" className="text-xs transition hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>Central de ajuda</a>
              <a href="/contato" className="text-xs transition hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>Contato</a>
              <a href="/privacidade" className="text-xs transition hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>Privacidade</a>
              <a href="/termos" className="text-xs transition hover:opacity-70" style={{ color: 'var(--wiz-muted)' }}>Termos de uso</a>
            </div>

            {/* Nota sobre disponibilidade */}
            <p className="text-xs text-center max-w-sm mx-auto" style={{ color: 'var(--wiz-muted)' }}>
              Seu link ficará disponível após a confirmação do pagamento.
              {' '}
              <span className="font-medium" style={{ color: 'var(--wiz-text)' }}>Sem frete — a surpresa é digital.</span>
            </p>

            <p className="text-xs text-center mt-4" style={{ color: 'var(--wiz-muted)' }}>
              © {new Date().getFullYear()} Espaço AmOri — Feito com 💜 no Brasil
            </p>
          </div>
        </div>
      </motion.div>
    )
  }

  // ── Fase: pagamento ───────────────────────────────────────────────────────
  return (
    <WizardShell
      step={7}
      totalSteps={TOTAL_STEPS}
      oriMessage={oriMsg}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      onNext={iniciarPagamento}
      nextLabel={loading ? 'Processando…' : 'Finalizar experiência →'}
      loading={loading}
      nextDisabled={
        !customerName.trim() ||
        !taxId ||
        (metodo === 'cartao' && (!cardNumber || !cardName || !cardExpiry || !cardCvv)) ||
        !presenteId
      }
      saving={saving}
    >
      <div className="space-y-6">
        {/* Preview emocional */}
        <div
          className="rounded-2xl p-5 text-center space-y-3"
          style={{
            backgroundColor: 'var(--wiz-card)',
            border: '1px solid var(--wiz-border)',
            boxShadow: '0 4px 24px rgba(201,122,142,0.10)',
          }}
        >
          <div className="text-3xl">💝</div>
          <h3 className="font-display font-bold text-sm" style={{ color: 'var(--wiz-text)' }}>
            Para {data.apelido_destinatario || data.nome_destinatario || 'quem você ama'}
          </h3>
          <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>
            {data.config_universo.universo_principal
              ? `Universo ${data.config_universo.universo_principal}`
              : 'Um universo sendo criado…'}
          </p>
        </div>

        {/* Resumo */}
        <div
          className="rounded-xl p-4 space-y-2"
          style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
        >
          <div className="flex justify-between"
          >
            <span className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
              {PLANO_NOMES[data.plano_tipo] ?? 'Plano'}
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
              R$ {base}
            </span>
          </div>
          {extras.map((e) => (
            <div key={e.label} className="flex justify-between"
            >
              <span className="text-sm" style={{ color: 'var(--wiz-muted)' }}>+ {e.label}</span>
              <span className="text-sm font-medium" style={{ color: 'var(--wiz-rose-dark)' }}>+R$ {e.valor}</span>
            </div>
          ))}
          {descontoAplicado !== null && descontoAplicado > 0 && (
            <div className="flex justify-between"
            >
              <span className="text-sm" style={{ color: 'var(--wiz-rose)' }}>Desconto</span>
              <span className="text-sm font-medium" style={{ color: 'var(--wiz-rose)' }}>−R$ {descontoAplicado}</span>
            </div>
          )}
          <div className="h-px" style={{ backgroundColor: 'var(--wiz-border)' }} />
          <div className="flex justify-between"
          >
            <span className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>Total</span>
            <span className="text-lg font-bold" style={{ color: 'var(--wiz-rose-dark)' }}>R$ {Math.max(0, total - (descontoAplicado ?? 0))}</span>
          </div>
        </div>

        {/* Cupom de desconto */}
        <div className="flex gap-2"
        >
          <input
            type="text"
            placeholder="Código do cupom"
            maxLength={20}
            value={cupomCodigo}
            onChange={(e) => setCupomCodigo(e.target.value.toUpperCase())}
            className="flex-1 rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
          <button
            onClick={() => setCupomCodigo('')}
            className="px-3 rounded-xl text-xs font-medium border transition-all"
            style={{
              backgroundColor: cupomCodigo ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: cupomCodigo ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
            }}
          >
            {cupomCodigo ? 'Limpar' : 'Cupom'}
          </button>
        </div>
        {cupomAplicadoMsg && (
          <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{cupomAplicadoMsg}</p>
        )}

        {/* Método de pagamento */}
        <div className="grid grid-cols-2 gap-2"
        >
          {(['pix', 'cartao'] as Metodo[]).map((m) => {
            const sel = metodo === m
            return (
              <button
                key={m}
                onClick={() => setMetodo(m)}
                className="rounded-xl py-3 text-sm font-medium border transition-all duration-150 min-h-[44px]"
                style={{
                  backgroundColor: sel ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                  borderColor: sel ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                  color: sel ? 'var(--wiz-rose-dark)' : 'var(--wiz-muted)',
                }}
              >
                {m === 'pix' ? '⚡ Pix (imediato)' : '💳 Cartão de crédito'}
              </button>
            )
          })}
        </div>

        {/* Nome completo */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            Nome completo
          </label>
          <input
            type="text"
            placeholder="Como consta no CPF"
            maxLength={120}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
        </div>

        {/* CPF/CNPJ */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--wiz-muted)' }}>
            CPF ou CNPJ
          </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="000.000.000-00"
            maxLength={18}
            value={taxId}
            onChange={(e) => setTaxId(e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
        </div>

        {/* Campos cartão */}
        {metodo === 'cartao' && (
          <div className="space-y-3">
            <input
              type="text"
              inputMode="numeric"
              placeholder="Número do cartão"
              maxLength={19}
              value={cardNumber}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim()
                setCardNumber(v)
              }}
              className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
              style={{
                backgroundColor: 'var(--wiz-input-bg)',
                borderColor: 'var(--wiz-border)',
                color: 'var(--wiz-text)',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
            <input
              type="text"
              placeholder="Nome no cartão"
              maxLength={60}
              value={cardName}
              onChange={(e) => setCardName(e.target.value.toUpperCase())}
              className="w-full rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
              style={{
                backgroundColor: 'var(--wiz-input-bg)',
                borderColor: 'var(--wiz-border)',
                color: 'var(--wiz-text)',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                inputMode="numeric"
                placeholder="MM/AA"
                maxLength={5}
                value={cardExpiry}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').replace(/^(\d{2})(\d)/, '$1/$2')
                  setCardExpiry(v)
                }}
                className="rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'var(--wiz-input-bg)',
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-text)',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              />
              <input
                type="text"
                inputMode="numeric"
                placeholder="CVV"
                maxLength={4}
                value={cardCvv}
                onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                className="rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'var(--wiz-input-bg)',
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-text)',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              />
            </div>
          </div>
        )}

        {/* QR Code Pix */}
        {pixData && (
          <div
            className="rounded-xl p-4 text-center space-y-3"
            style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
          >
            <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>Escaneie o QR Code no seu banco</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pixData.qr_code}
              alt="QR Code Pix"
              className="w-40 h-40 mx-auto rounded-lg bg-white p-2"
            />
            <button
              onClick={() => copiar(pixData.qr_code_text, 'pix')}
              className="text-xs transition"
              style={{ color: 'var(--wiz-rose)' }}
            >
              {copiado === 'pix' ? 'Copiado!' : 'Copiar código Pix'}
            </button>
            <p className="text-xs animate-pulse" style={{ color: 'var(--wiz-muted)' }}>
              Aguardando confirmação…
            </p>
          </div>
        )}

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

        <p className="text-xs text-center leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
          🔒 Pagamento 100% seguro via PagBank.
        </p>
      </div>
    </WizardShell>
  )
}
