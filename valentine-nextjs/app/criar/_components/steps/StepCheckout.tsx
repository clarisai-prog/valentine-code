'use client'

import { useState } from 'react'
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

export default function StepCheckout({ data, presenteId, onBack, onSaveDraft, saving }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [descontoAplicado, setDescontoAplicado] = useState<number | null>(null)
  const [cupomAplicadoMsg, setCupomAplicadoMsg] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')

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
  const total = base + totalExtras - (descontoAplicado ?? 0)

  // ── Pagamento ───────────────────────────────────────────────────────────
  async function iniciarPagamento() {
    if (!presenteId) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presenteId,
          planoTipo: data.plano_tipo,
          addJornada: data.addon_jornada,
          addCeuEstelar: data.addon_ceu_estelar,
          addMomentoFinal: data.addon_momento_final,
          cupomCodigo: cupomCodigo.trim() || undefined,
          customerName: customerName.trim() || undefined,
          customerEmail: customerEmail.trim() || undefined,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao criar checkout')

      if (json.link) {
        window.open(json.link, '_blank')
      } else {
        throw new Error('Link de pagamento não retornado')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento')
    } finally {
      setLoading(false)
    }
  }

  return (
    <WizardShell
      step={TOTAL_STEPS}
      totalSteps={TOTAL_STEPS}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      saving={saving}
      oriMessage={oriMsg}
    >
      <div className="space-y-6">
        {/* Resumo do pedido */}
        <div
          className="rounded-2xl p-5 space-y-3"
          style={{
            backgroundColor: 'var(--wiz-card)',
            border: '1px solid var(--wiz-border)',
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
            Resumo do pedido
          </p>
          <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-text)' }}>
            <span>{PLANO_NOMES[data.plano_tipo]}</span>
            <span>R$ {base.toFixed(2)}</span>
          </div>
          {extras.map((e) => (
            <div key={e.label} className="flex justify-between text-sm" style={{ color: 'var(--wiz-text)' }}>
              <span>{e.label}</span>
              <span>+ R$ {e.valor.toFixed(2)}</span>
            </div>
          ))}
          {descontoAplicado && descontoAplicado > 0 && (
            <div className="flex justify-between text-sm" style={{ color: 'var(--wiz-rose)' }}>
              <span>Desconto</span>
              <span>- R$ {descontoAplicado.toFixed(2)}</span>
            </div>
          )}
          <div className="border-t pt-3 flex justify-between font-semibold" style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-text)' }}>
            <span>Total</span>
            <span>R$ {total.toFixed(2)}</span>
          </div>
        </div>

        {/* Seus dados */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--wiz-muted)' }}>
            Seus dados
          </p>
          <input
            type="text"
            placeholder="Nome completo"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
            }}
          />
          <input
            type="email"
            placeholder="seu@email.com"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
            }}
          />
        </div>

        {/* Cupom */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Cupom de desconto"
            value={cupomCodigo}
            onChange={(e) => setCupomCodigo(e.target.value)}
            className="flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
            }}
          />
          <button
            onClick={() => { setCupomCodigo(''); setDescontoAplicado(null); setCupomAplicadoMsg(null) }}
            className="px-4 py-2.5 rounded-xl text-sm border transition"
            style={{
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-muted)',
            }}
          >
            Limpar
          </button>
        </div>
        {cupomAplicadoMsg && <p className="text-xs" style={{ color: 'var(--wiz-rose)' }}>{cupomAplicadoMsg}</p>}

        {/* Erro */}
        {error && (
          <div className="rounded-xl p-3 text-sm" style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#EF4444' }}>
            {error}
          </div>
        )}

        {/* Botão de pagamento */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={iniciarPagamento}
          disabled={loading || !presenteId}
          className="w-full rounded-xl py-3.5 font-semibold text-sm transition disabled:opacity-50"
          style={{
            backgroundColor: 'var(--wiz-rose)',
            color: '#FFFFFF',
            boxShadow: '0 4px 16px rgba(201,122,142,0.35)',
          }}
        >
          {loading ? 'Preparando pagamento...' : `Pagar R$ ${total.toFixed(2)}`}
        </motion.button>

        <p className="text-xs text-center" style={{ color: 'var(--wiz-muted)' }}>
          Você será redirecionado para o ambiente seguro da InfinitePay para finalizar o pagamento.
        </p>
      </div>
    </WizardShell>
  )
}
