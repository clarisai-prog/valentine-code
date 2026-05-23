'use client'

import { useState } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { PLANO_PRECOS, JOGO_PRECOS } from '@/lib/presenteConfig'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onBack: () => void
  saving?: boolean
}

type Metodo = 'pix' | 'cartao'
type Fase = 'plano' | 'pagamento' | 'confirmacao'

interface PixData { qr_code: string; qr_code_text: string; transacao_id: string }
interface ConfirmacaoData { link_hash: string; codigo_protecao: string; transacao_id: string }

const PLANOS = [
  {
    tipo: 1 as const,
    nome: 'Essencial',
    validade: '3 meses',
    preco: PLANO_PRECOS[1],
    microcopy: 'Para quem quer algo bonito e simples.',
    badge: null,
    recursos: ['Carta lacrada', 'Galeria de fotos (5)', 'Playlist (5)', 'Contador ao vivo', 'QR Code'],
  },
  {
    tipo: 2 as const,
    nome: 'Universo',
    validade: '6 meses',
    preco: PLANO_PRECOS[2],
    microcopy: 'Para quem quer a experiência completa.',
    badge: 'Mais escolhido',
    recursos: ['Tudo do Essencial', 'Flip Cards', 'Curiosidades da data', 'Linha do tempo', 'Compatibilidade', 'Conquistas', 'Galeria (12)', 'Playlist (20)'],
  },
  {
    tipo: 3 as const,
    nome: 'Amor Eterno',
    validade: '1 ano',
    preco: PLANO_PRECOS[3],
    microcopy: 'Para quem quer eternizar.',
    badge: 'Completo',
    recursos: ['Tudo do Universo', 'Mapa estelar', 'Proposta Sim/Não', 'Carta lacrada premium'],
  },
]

const inputStyle = {
  backgroundColor: 'var(--wiz-input-bg)',
  borderColor: 'var(--wiz-border)',
  color: 'var(--wiz-text)',
}

export default function Step6Checkout({ data, update, presenteId, onBack, saving }: Props) {
  const [fase, setFase] = useState<Fase>('plano')
  const [metodo, setMetodo] = useState<Metodo>('pix')
  const [taxId, setTaxId] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pixData, setPixData] = useState<PixData | null>(null)
  const [confirmacao, setConfirmacao] = useState<ConfirmacaoData | null>(null)
  const [codigoRevelado, setCodigoRevelado] = useState(false)
  const [copiado, setCopiado] = useState<'link' | 'codigo' | null>(null)

  const planoSelecionado = PLANOS.find((p) => p.tipo === data.plano_tipo)!

  function copiar(texto: string, tipo: 'link' | 'codigo') {
    navigator.clipboard.writeText(texto).then(() => {
      setCopiado(tipo)
      setTimeout(() => setCopiado(null), 2000)
    })
  }

  async function iniciarPagamento() {
    if (!presenteId) return
    setLoading(true)
    setError(null)
    try {
      const body: Record<string, unknown> = {
        presenteId,
        planoTipo: data.plano_tipo,
        addJogo: false,
        metodo,
        taxId: taxId.replace(/\D/g, ''),
      }
      if (metodo === 'cartao') {
        body.cardNumber = cardNumber.replace(/\s/g, '')
        body.cardHolder = cardName
        body.cardExpiry = cardExpiry
        body.cardCvv = cardCvv
      }

      const res = await fetch('/api/pagbank/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao iniciar pagamento')

      if (metodo === 'pix' && json.qr_code) {
        setPixData({ qr_code: json.qr_code, qr_code_text: json.qr_code_text, transacao_id: json.transacao_id })
        pollPagamento(json.transacao_id)
      } else if (metodo === 'cartao' && json.status === 'PAID') {
        const conf = await buscarConfirmacao(json.transacao_id)
        if (conf) { setConfirmacao(conf); setFase('confirmacao') }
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
        return { link_hash: json.link_hash, codigo_protecao: json.codigo_protecao, transacao_id: transacaoId }
      }
    } catch { /* ignore */ }
    return null
  }

  function pollPagamento(transacaoId: string) {
    let tentativas = 0
    const timer = setInterval(async () => {
      tentativas++
      if (tentativas > 60) { clearInterval(timer); return }
      const conf = await buscarConfirmacao(transacaoId)
      if (conf) {
        clearInterval(timer)
        setConfirmacao(conf)
        setFase('confirmacao')
      }
    }, 5000)
  }

  const origemBase = typeof window !== 'undefined' ? window.location.origin : ''

  // ── Fase: seleção de plano ─────────────────────────────────────────────────
  if (fase === 'plano') {
    return (
      <WizardShell
        step={9}
        totalSteps={8}
        oriMessage="Quase lá! Escolha o plano que vai fazer a experiência de vocês durar."
        onBack={onBack}
        onNext={() => setFase('pagamento')}
        nextLabel="Ir para pagamento →"
        saving={saving}
      >
        <div className="mb-6">
          <h2
            className="font-display font-bold"
            style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
          >
            Escolha o{' '}
            <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
              plano
            </span>
          </h2>
        </div>

        <div className="space-y-3">
          {PLANOS.map((p) => {
            const selected = data.plano_tipo === p.tipo
            return (
              <button
                key={p.tipo}
                onClick={() => update({ plano_tipo: p.tipo })}
                className="w-full text-left rounded-2xl border-2 p-4 transition-all duration-150 hover:-translate-y-0.5"
                style={{
                  borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                  backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-card)',
                  boxShadow: selected
                    ? '0 4px 16px rgba(201,122,142,0.20)'
                    : '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="font-semibold text-sm"
                      style={{ color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}
                    >
                      {p.nome}
                    </span>
                    {p.badge && (
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{
                          backgroundColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-rose-light)',
                          color: selected ? '#FFFFFF' : 'var(--wiz-rose-dark)',
                        }}
                      >
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <div className="text-right ml-2 flex-shrink-0">
                    <span
                      className="text-lg font-bold"
                      style={{ color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}
                    >
                      R$ {p.preco}
                    </span>
                    <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{p.validade}</p>
                  </div>
                </div>
                <p className="text-xs mb-2" style={{ color: 'var(--wiz-muted)' }}>{p.microcopy}</p>
                <ul className="space-y-0.5">
                  {p.recursos.map((r) => (
                    <li key={r} className="text-xs flex items-center gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      <span style={{ color: 'var(--wiz-rose)' }}>✓</span> {r}
                    </li>
                  ))}
                </ul>
                <p className="text-xs mt-2" style={{ color: 'var(--wiz-rose-dark)', opacity: 0.8 }}>
                  + Jogo Temático por R$ {JOGO_PRECOS[p.tipo]} (add-on opcional)
                </p>
              </button>
            )
          })}
        </div>
      </WizardShell>
    )
  }

  // ── Fase: pagamento ────────────────────────────────────────────────────────
  if (fase === 'pagamento') {
    return (
      <WizardShell
        step={9}
        totalSteps={8}
        oriMessage="Finalizando seu universo…"
        onBack={() => setFase('plano')}
        onNext={iniciarPagamento}
        nextLabel={loading ? 'Processando…' : 'Finalizar e criar →'}
        loading={loading}
        nextDisabled={!taxId || (metodo === 'cartao' && (!cardNumber || !cardName || !cardExpiry || !cardCvv))}
        saving={saving}
      >
        <div className="mb-6">
          <h2
            className="font-display font-bold"
            style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
          >
            Pagamento
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--wiz-muted)' }}>
            Plano {planoSelecionado.nome} — R$ {planoSelecionado.preco}
          </p>
        </div>

        <div className="space-y-4">
          {/* Método */}
          <div className="grid grid-cols-2 gap-2">
            {(['pix', 'cartao'] as Metodo[]).map((m) => {
              const sel = metodo === m
              return (
                <button
                  key={m}
                  onClick={() => setMetodo(m)}
                  className="rounded-xl py-3 text-sm font-medium border transition-all duration-150 min-h-[44px]"
                  style={{
                    backgroundColor: sel ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
                    borderColor:     sel ? 'var(--wiz-rose)'       : 'var(--wiz-border)',
                    color:           sel ? 'var(--wiz-rose-dark)'  : 'var(--wiz-muted)',
                    fontWeight:      sel ? 600 : 400,
                  }}
                >
                  {m === 'pix' ? '⚡ Pix (imediato)' : '💳 Cartão de crédito'}
                </button>
              )
            })}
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
              style={inputStyle}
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
                style={inputStyle}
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
                style={inputStyle}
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
                  style={inputStyle}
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
                  style={inputStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                />
              </div>
            </div>
          )}

          {/* QR Code Pix (após gerar) */}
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
                onClick={() => copiar(pixData.qr_code_text, 'link')}
                className="text-xs transition"
                style={{ color: 'var(--wiz-rose)' }}
              >
                {copiado === 'link' ? 'Copiado!' : 'Copiar código Pix'}
              </button>
              <p className="text-xs animate-pulse" style={{ color: 'var(--wiz-muted)' }}>
                Aguardando confirmação…
              </p>
            </div>
          )}

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}

          <p className="text-xs text-center leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
            🔒 Pagamento 100% seguro. Após confirmação, seu link e código ficam disponíveis em menos de 1 minuto.
          </p>
          <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)', opacity: 0.6 }}>
            Satisfação garantida. Se não gostar, entre em contato em até 7 dias.
          </p>
        </div>
      </WizardShell>
    )
  }

  // ── Fase: confirmação ──────────────────────────────────────────────────────
  if (fase === 'confirmacao' && confirmacao) {
    const linkPublico = `${origemBase}/p/${confirmacao.link_hash}`

    return (
      <div
        className="wizard-theme min-h-screen flex flex-col items-center justify-center px-4 pb-32"
        style={{ backgroundColor: 'var(--wiz-bg)' }}
      >
        <div className="w-full max-w-xl text-center space-y-6">
          {/* Celebração */}
          <div className="text-6xl">🎉</div>
          <div>
            <h1
              className="font-display font-bold mb-2"
              style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: 'var(--wiz-text)' }}
            >
              O universo de vocês está{' '}
              <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
                pronto!
              </span>
            </h1>
            <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
              Ori enviou o link e o código por e-mail. Aqui estão:
            </p>
          </div>

          {/* Link */}
          <div
            className="rounded-2xl p-5 space-y-2 text-left"
            style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)', boxShadow: '0 4px 24px rgba(201,122,142,0.10)' }}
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
            style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)', boxShadow: '0 4px 24px rgba(201,122,142,0.10)' }}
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
            Envie o link e o código <strong>separadamente</strong> para
            manter a surpresa. O destinatário precisará dos dois para acessar.
          </p>

          {/* Upsell jogo */}
          <div
            className="rounded-2xl p-5"
            style={{ backgroundColor: 'var(--wiz-ori-bg)', border: '1px solid var(--wiz-border)' }}
          >
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--wiz-text)' }}>
              🎮 Quer adicionar o Jogo Temático?
            </p>
            <p className="text-xs mb-3" style={{ color: 'var(--wiz-muted)' }}>
              A partir de R$ {JOGO_PRECOS[data.plano_tipo]} — gerado automaticamente com o universo de vocês.
            </p>
            <a
              href={presenteId ? `/dashboard?presente=${presenteId}&addon=jogo` : '/dashboard'}
              className="block w-full text-center rounded-xl py-2.5 text-sm font-medium transition hover:opacity-90"
              style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}
            >
              Adicionar →
            </a>
          </div>

          {/* Ir ao painel */}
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
        </div>
      </div>
    )
  }

  return null
}
