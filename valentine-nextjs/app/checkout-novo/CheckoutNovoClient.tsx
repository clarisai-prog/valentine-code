'use client'

// Pele NOVA do checkout (F6) — quiet luxury. Consome useCheckout (lógica fiel do
// vivo) e veste com a transição form → "cofre": ao nascer o pagamento, o formulário
// recolhe e o presente é "selado" num cofre vinho emoldurado (nunca preto). Reusa o
// Brick / StatusScreen / TrustFooter do checkout vivo por import. NÃO toca produção.
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Copy, Check, Timer, Lock, ChevronLeft } from 'lucide-react'
import FundoVivo from '@/app/criar-novo/_components/FundoVivo'
import OriOrbe from '@/app/criar-novo/_components/OriOrbe'
import CheckoutStatusScreen from '@/app/checkout/_components/CheckoutStatusScreen'
import CheckoutTrustFooter from '@/components/checkout/CheckoutTrustFooter'
import { useCheckout, PLANOS_CHECKOUT, type CheckoutPresente } from './_hooks/useCheckout'

const MpBrickContainer = dynamic(() => import('@/app/checkout/_components/MpBrickContainer'), { ssr: false })

// Cofre: vinho profundo da paleta, emoldurado como "display" (nunca #000).
const VINHO = 'linear-gradient(180deg, #2a0e1a 0%, #3a1626 100%)'
const DISPLAY = {
  border: '1px solid rgba(255,250,248,0.12)',
  boxShadow: 'inset 0 1px 0 rgba(255,250,248,0.07), 0 22px 48px -18px rgba(58,22,38,0.55)',
}

export default function CheckoutNovoClient({ presente }: { presente: CheckoutPresente }) {
  const router = useRouter()
  const reduce = useReducedMotion()
  const c = useCheckout(presente)

  const inputStyle = { backgroundColor: 'var(--wiz-input-bg)', borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)' }
  const temCofre = !!c.orderData

  // Presente já ativo → não há o que cobrar.
  if (presente.status_ativo) {
    return (
      <div className="wizard-theme pele-glass relative min-h-[100dvh] flex items-center justify-center px-4" style={{ backgroundColor: 'var(--wiz-bg)' }}>
        <FundoVivo />
        <div className="relative z-10 w-full max-w-md rounded-2xl p-8 text-center space-y-4" style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}>
          <p className="text-3xl" style={{ color: 'var(--wiz-rose)' }}>♡</p>
          <h2 className="font-display font-bold text-lg" style={{ color: 'var(--wiz-text)' }}>Presente já ativo</h2>
          <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>O presente para {c.destinatarioDisplay} já foi ativado com sucesso.</p>
          <button onClick={() => router.push('/dashboard')} className="w-full py-3 rounded-xl font-semibold text-sm text-white" style={{ backgroundColor: 'var(--wiz-rose)' }}>
            Ver meu presente
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="wizard-theme pele-glass relative min-h-[100dvh] flex flex-col" style={{ backgroundColor: 'var(--wiz-bg)' }}>
      <FundoVivo />

      {/* Header */}
      <header className="sticky top-0 z-30 px-5 md:px-8 py-3.5 flex items-center justify-between" style={{ backgroundColor: 'rgba(247,241,232,0.72)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-2.5">
          <OriOrbe size={26} />
          <span className="font-display text-base tracking-tight" style={{ color: 'var(--wiz-text)' }}>
            Espaço<span style={{ color: 'var(--wiz-rose)' }}>AmOri</span>
          </span>
        </div>
        <button onClick={() => router.push('/criar')} className="inline-flex items-center gap-1 text-xs tracking-wide transition-opacity hover:opacity-60" style={{ color: 'var(--wiz-muted)' }}>
          <ChevronLeft size={14} /> Voltar
        </button>
      </header>

      <main className="relative z-20 flex-1 px-5 md:px-8 py-6">
        <div className="w-full max-w-lg mx-auto space-y-6">
          <div>
            <h1 className="font-display text-2xl" style={{ color: 'var(--wiz-text)' }}>Finalizar</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--wiz-muted)' }}>Presente para {c.destinatarioDisplay}</p>
          </div>

          {/* Resumo do pedido — sempre visível */}
          <div className="rounded-2xl p-5 space-y-3" style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--wiz-muted)' }}>Resumo do pedido</p>
            <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-text)' }}>
              <span>{c.nomePlano(c.planoTipo)}</span>
              <span>R$ {c.base.toFixed(2)}</span>
            </div>
            {c.extras.map((e) => (
              <div key={e.label} className="flex justify-between text-sm" style={{ color: 'var(--wiz-text)' }}>
                <span>{e.label}</span><span>+ R$ {e.valor.toFixed(2)}</span>
              </div>
            ))}
            {c.descontoAplicado && c.descontoAplicado > 0 && (
              <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-rose)' }}>
                <span>Desconto</span><span>- R$ {c.descontoAplicado.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t pt-3 flex justify-between font-semibold" style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)' }}>
              <span>Total</span><span>R$ {c.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Erro (transversal) */}
          {c.error && (
            <div className="rounded-xl p-3 text-sm" style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#EF4444' }}>{c.error}</div>
          )}

          {/* 3DS — autenticação do banco (transversal) */}
          {c.threeDsInfo && c.orderData?.paymentId && (
            <div className="space-y-3">
              <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>Autenticação segura do banco</p>
              <CheckoutStatusScreen paymentId={c.orderData.paymentId} publicKey={process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY || ''} threeDsInfo={c.threeDsInfo} />
              <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>Complete a verificação acima. Após concluir, seu pagamento será processado.</p>
            </div>
          )}
          {c.challengeUrl && !c.threeDsInfo && (
            <div className="space-y-3">
              <p className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>Autenticação segura do banco</p>
              <iframe src={c.challengeUrl} className="w-full rounded-xl border" style={{ height: 420, borderColor: 'var(--wiz-border)' }} title="Autenticação 3DS" />
              <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>Complete a verificação acima. Após concluir, seu pagamento será processado.</p>
            </div>
          )}

          {/* Transição form → cofre */}
          <AnimatePresence mode="wait" initial={false}>
            {!temCofre ? (
              <motion.section
                key="form"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                {/* Plano */}
                <div className="space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--wiz-muted)' }}>Escolha seu plano</p>
                  <div className="grid gap-2" role="radiogroup" aria-label="Plano do presente">
                    {PLANOS_CHECKOUT.map((p) => {
                      const selected = c.planoTipo === p.tipo
                      return (
                        <button key={p.tipo} type="button" role="radio" aria-checked={selected} onClick={() => c.selectPlano(p.tipo)}
                          className="text-left rounded-xl border-2 p-3.5 transition-all flex items-center justify-between gap-3 hover:-translate-y-0.5"
                          style={{ borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)', backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-card)' }}>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>{c.nomePlano(p.tipo)}</span>
                              {p.destaque && <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{ backgroundColor: 'var(--wiz-rose)', color: '#fff' }}>{p.destaque}</span>}
                            </div>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>{`${p.prefixo}${c.limiteFotosPlano(p.tipo)} fotos · ${c.validadeLabel(p.tipo)}`}</p>
                          </div>
                          <span className="text-base font-bold whitespace-nowrap" style={{ color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>R$ {c.precoPlano(p.tipo)}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Dados */}
                <div className="space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--wiz-muted)' }}>Seus dados</p>
                  <input type="text" placeholder="Nome completo" value={c.customerName} onChange={(e) => c.setCustomerName(e.target.value)} className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none" style={inputStyle} aria-label="Nome completo" />
                  <input type="email" placeholder="seu@email.com" value={c.customerEmail} onChange={(e) => c.setCustomerEmail(e.target.value)} className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none" style={inputStyle} aria-label="E-mail" />
                </div>

                {/* Método */}
                <div className="space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--wiz-muted)' }}>Forma de pagamento</p>
                  <div className="flex gap-2">
                    {(['pix', 'cartao'] as const).map((m) => {
                      const on = c.metodo === m
                      return (
                        <button key={m} onClick={() => c.setMetodo(m)} className="flex-1 rounded-xl py-2.5 text-sm border transition"
                          style={{ borderColor: on ? 'var(--wiz-rose)' : 'var(--wiz-border)', backgroundColor: on ? 'var(--wiz-rose-light)' : 'var(--wiz-card)', color: on ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}>
                          {m === 'pix' ? 'PIX' : 'Cartão'}
                        </button>
                      )
                    })}
                  </div>
                  {c.metodo === 'cartao' && (
                    <motion.button whileTap={reduce ? undefined : { scale: 0.98 }} onClick={c.abrirBrickCartao} disabled={c.loading}
                      className="w-full rounded-xl py-3.5 font-semibold text-sm text-white transition disabled:opacity-50"
                      style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}>
                      Pagar com cartão · R$ {c.total.toFixed(2)}
                    </motion.button>
                  )}
                </div>

                {/* Cupom */}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input type="text" placeholder="Cupom de desconto" value={c.cupomCodigo} onChange={(e) => c.setCupomCodigo(e.target.value)} className="flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none" style={inputStyle} aria-label="Cupom de desconto" />
                    <button onClick={c.aplicarCupom} className="px-4 py-2.5 rounded-xl text-sm border transition" style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}>Aplicar</button>
                    <button onClick={c.limparCupom} className="px-4 py-2.5 rounded-xl text-sm border transition" style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}>Limpar</button>
                  </div>
                  {c.cupomAplicadoMsg && <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{c.cupomAplicadoMsg}</p>}
                </div>

                {/* CTA PIX */}
                {c.metodo === 'pix' && (
                  <motion.button whileTap={reduce ? undefined : { scale: 0.98 }} onClick={() => c.iniciarPagamento()} disabled={c.loading || !c.customerEmail.trim()}
                    className="w-full rounded-xl py-3.5 font-semibold text-sm text-white transition disabled:opacity-50"
                    style={{ backgroundColor: 'var(--wiz-rose)', boxShadow: '0 4px 16px rgba(201,122,142,0.35)' }}>
                    {c.loading ? 'Preparando pagamento…' : `Pagar R$ ${c.total.toFixed(2)}`}
                  </motion.button>
                )}

                <CheckoutTrustFooter planName={c.nomePlano(c.planoTipo)} planPrice={c.total} paymentMethod={c.metodo === 'cartao' ? 'card' : 'pix'} variant="full" />
              </motion.section>
            ) : (
              <motion.section
                key="cofre"
                initial={reduce ? false : { opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                {/* O cofre: vinho emoldurado (nunca preto) */}
                <div className="rounded-2xl p-6 space-y-4 flex flex-col items-center text-center" style={{ background: VINHO, ...DISPLAY }}>
                  <div className="flex items-center gap-2" style={{ color: 'rgba(255,250,248,0.85)' }}>
                    <Lock size={15} strokeWidth={1.6} />
                    <span className="font-display text-base">
                      {c.pagamentoAprovado ? 'Presente guardado' : 'Selando o presente de vocês'}
                    </span>
                  </div>

                  {/* Sucesso */}
                  {c.pagamentoAprovado ? (
                    <p className="text-sm" style={{ color: 'rgba(255,250,248,0.75)' }}>♡ Pagamento confirmado. Redirecionando…</p>
                  ) : (c.orderData?.qrCodeBase64 || c.orderData?.qrCode || c.orderData?.ticketUrl) ? (
                    // PIX
                    <>
                      <p className="text-xs" style={{ color: 'rgba(255,250,248,0.7)' }}>Escaneie o QR code PIX</p>
                      {c.orderData?.qrCodeBase64 ? (
                        <div className="bg-white rounded-2xl p-3">
                          {/* eslint-disable-next-line @next/next/no-img-element -- QR PIX em base64 (data URI); next/image não se aplica */}
                          <img src={`data:image/png;base64,${c.orderData.qrCodeBase64}`} alt="QR Code PIX" width={196} height={196} className="mx-auto" />
                        </div>
                      ) : c.orderData?.ticketUrl ? (
                        <a href={c.orderData.ticketUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline" style={{ color: 'var(--wiz-rose-light)' }}>Visualizar QR Code no Mercado Pago</a>
                      ) : null}
                      {c.orderData?.qrCode && (
                        <button onClick={c.copiarPix} className="inline-flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl border transition"
                          style={{ borderColor: 'rgba(255,250,248,0.25)', color: 'rgba(255,250,248,0.85)', backgroundColor: c.copiado ? 'rgba(255,250,248,0.12)' : 'transparent' }}>
                          {c.copiado ? <><Check size={13} /> Copiado!</> : <><Copy size={13} /> Copiar código PIX</>}
                        </button>
                      )}
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,250,248,0.6)' }}>
                        <Timer size={12} /> Aguardando confirmação…
                      </div>
                    </>
                  ) : (
                    // Cartão em processamento
                    <>
                      <span className="w-6 h-6 rounded-full animate-spin" style={{ border: '2px solid rgba(255,250,248,0.3)', borderTopColor: 'rgba(255,250,248,0.9)' }} />
                      <p className="text-xs" style={{ color: 'rgba(255,250,248,0.7)' }}>Confirmando com a operadora…</p>
                    </>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Overlay do Brick de cartão — persistente fora do fluxo de scroll */}
      <MpBrickContainer apiRef={c.brickApiRef} />
    </div>
  )
}
