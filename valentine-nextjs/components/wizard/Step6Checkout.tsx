'use client'

import { useState } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { PLANO_PRECOS, JOGO_PRECOS } from '@/lib/presenteConfig'
import { cn } from '@/lib/utils'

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
        // Inicia polling para verificar pagamento
        pollPagamento(json.transacao_id)
      } else if (metodo === 'cartao' && json.status === 'PAID') {
        // Cartão aprovado imediatamente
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
      if (tentativas > 60) { clearInterval(timer); return } // 5 minutos
      const conf = await buscarConfirmacao(transacaoId)
      if (conf) {
        clearInterval(timer)
        setConfirmacao(conf)
        setFase('confirmacao')
      }
    }, 5000)
  }

  const origemBase = typeof window !== 'undefined' ? window.location.origin : ''

  // ── Fase: seleção de plano ──────────────────────────────────────────────────
  if (fase === 'plano') {
    return (
      <WizardShell
        step={6}
        totalSteps={6}
        oriMessage="Quase lá! Escolha o plano que vai fazer a experiência de vocês durar."
        onBack={onBack}
        onNext={() => setFase('pagamento')}
        nextLabel="Ir para pagamento →"
        saving={saving}
      >
        <h2 className="text-xl font-bold text-white mb-6">Escolha o plano</h2>
        <div className="space-y-3">
          {PLANOS.map((p) => (
            <button
              key={p.tipo}
              onClick={() => update({ plano_tipo: p.tipo })}
              className={cn(
                'w-full text-left rounded-xl border p-4 transition',
                data.plano_tipo === p.tipo
                  ? 'border-pink-500 bg-pink-500/10'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              )}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{p.nome}</span>
                  {p.badge && (
                    <span className="text-xs bg-pink-500/20 text-pink-400 px-2 py-0.5 rounded-full">
                      {p.badge}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-white">R$ {p.preco}</span>
                  <p className="text-xs text-white/40">{p.validade}</p>
                </div>
              </div>
              <p className="text-xs text-white/40 mb-2">{p.microcopy}</p>
              <ul className="space-y-0.5">
                {p.recursos.map((r) => (
                  <li key={r} className="text-xs text-white/50 flex items-center gap-1">
                    <span className="text-green-400">✓</span> {r}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-purple-400 mt-2">
                + Jogo Temático por R$ {JOGO_PRECOS[p.tipo]} (add-on opcional)
              </p>
            </button>
          ))}
        </div>
      </WizardShell>
    )
  }

  // ── Fase: pagamento ────────────────────────────────────────────────────────
  if (fase === 'pagamento') {
    return (
      <WizardShell
        step={6}
        totalSteps={6}
        oriMessage="Finalizando seu universo…"
        onBack={() => setFase('plano')}
        onNext={iniciarPagamento}
        nextLabel={loading ? 'Processando…' : `Finalizar e criar →`}
        loading={loading}
        nextDisabled={!taxId || (metodo === 'cartao' && (!cardNumber || !cardName || !cardExpiry || !cardCvv))}
        saving={saving}
      >
        <h2 className="text-xl font-bold text-white mb-2">Pagamento</h2>
        <p className="text-sm text-white/50 mb-6">
          Plano {planoSelecionado.nome} — R$ {planoSelecionado.preco}
        </p>

        <div className="space-y-4">
          {/* Método */}
          <div className="grid grid-cols-2 gap-2">
            {(['pix', 'cartao'] as Metodo[]).map((m) => (
              <button
                key={m}
                onClick={() => setMetodo(m)}
                className={cn(
                  'rounded-xl py-3 text-sm font-medium transition',
                  metodo === m ? 'bg-pink-500 text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'
                )}
              >
                {m === 'pix' ? '⚡ Pix (imediato)' : '💳 Cartão de crédito'}
              </button>
            ))}
          </div>

          {/* CPF/CNPJ */}
          <div>
            <label className="block text-sm text-white/60 mb-1">CPF ou CNPJ</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="000.000.000-00"
              maxLength={18}
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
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
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
              />
              <input
                type="text"
                placeholder="Nome no cartão"
                maxLength={60}
                value={cardName}
                onChange={(e) => setCardName(e.target.value.toUpperCase())}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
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
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="CVV"
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/60 transition"
                />
              </div>
            </div>
          )}

          {/* QR Code Pix (após gerar) */}
          {pixData && (
            <div className="bg-white/5 rounded-xl p-4 text-center space-y-3">
              <p className="text-sm text-white/60">Escaneie o QR Code no seu banco</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pixData.qr_code}
                alt="QR Code Pix"
                className="w-40 h-40 mx-auto rounded-lg bg-white p-2"
              />
              <button
                onClick={() => copiar(pixData.qr_code_text, 'link')}
                className="text-xs text-pink-400 hover:text-pink-300"
              >
                {copiado === 'link' ? 'Copiado!' : 'Copiar código Pix'}
              </button>
              <p className="text-xs text-white/30 animate-pulse">Aguardando confirmação…</p>
            </div>
          )}

          {error && <p className="text-sm text-red-400 text-center">{error}</p>}

          <p className="text-xs text-white/30 text-center leading-relaxed">
            🔒 Pagamento 100% seguro. Após confirmação, seu link e código ficam disponíveis em menos de 1 minuto.
          </p>
          <p className="text-xs text-white/20 text-center">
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
      <div className="min-h-screen flex flex-col items-center justify-center px-4 pb-32">
        <div className="w-full max-w-xl text-center space-y-6">
          {/* Celebração */}
          <div className="text-6xl">🎉</div>
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">
              O universo de vocês está pronto!
            </h1>
            <p className="text-white/50 text-sm">
              Ori enviou o link e o código por e-mail. Aqui estão:
            </p>
          </div>

          {/* Link */}
          <div className="glass rounded-2xl p-5 space-y-2">
            <p className="text-xs text-white/40">Seu link</p>
            <p className="text-white font-mono text-sm break-all">{linkPublico}</p>
            <button
              onClick={() => copiar(linkPublico, 'link')}
              className="text-xs text-pink-400 hover:text-pink-300"
            >
              {copiado === 'link' ? '✓ Copiado!' : 'Copiar link'}
            </button>
          </div>

          {/* Código */}
          <div className="glass rounded-2xl p-5 space-y-2">
            <p className="text-xs text-white/40">Código de acesso</p>
            <div className="flex items-center justify-center gap-3">
              <p className="text-white font-mono text-xl tracking-widest">
                {codigoRevelado ? confirmacao.codigo_protecao : '● ● ● ● ● ● ● ●'}
              </p>
            </div>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setCodigoRevelado(!codigoRevelado)}
                className="text-xs text-white/40 hover:text-white/70"
              >
                {codigoRevelado ? 'Ocultar' : 'Revelar'}
              </button>
              {codigoRevelado && (
                <button
                  onClick={() => copiar(confirmacao.codigo_protecao, 'codigo')}
                  className="text-xs text-pink-400 hover:text-pink-300"
                >
                  {copiado === 'codigo' ? '✓ Copiado!' : 'Copiar código'}
                </button>
              )}
            </div>
          </div>

          <p className="text-xs text-white/30 leading-relaxed">
            Envie o link e o código <strong className="text-white/50">separadamente</strong> para
            manter a surpresa. O destinatário precisará dos dois para acessar.
          </p>

          {/* Upsell jogo */}
          <div className="glass rounded-2xl p-5 border border-purple-500/20">
            <p className="text-sm font-semibold text-white mb-1">🎮 Quer adicionar o Jogo Temático?</p>
            <p className="text-xs text-white/40 mb-3">
              A partir de R$ {JOGO_PRECOS[data.plano_tipo]} — gerado automaticamente com o universo de vocês.
            </p>
            <a
              href={presenteId ? `/dashboard?presente=${presenteId}&addon=jogo` : '/dashboard'}
              className="block w-full text-center bg-purple-500 hover:bg-purple-600 text-white rounded-xl py-2.5 text-sm font-medium transition"
            >
              Adicionar →
            </a>
          </div>

          {/* Ir ao painel */}
          <a
            href="/dashboard"
            className="block w-full text-center bg-pink-500 hover:bg-pink-600 text-white rounded-xl py-3 font-semibold transition shadow-lg shadow-pink-500/20"
          >
            Ir para o painel →
          </a>
        </div>
      </div>
    )
  }

  return null
}
