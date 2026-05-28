'use client'

import WizardShell from '@/app/criar/_components/WizardShell'
import { PLANO_PRECOS, PLANO_NOMES, PLANO_LIMITE_FOTOS, PLANO_LIMITE_PLAYLIST, PLANO_PERMANENTE, PLANO_VALIDADE, PLANO_INCLUI_ADDONS, ADDON_PRECOS } from '@/lib/presente/presenteConfig'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { TOTAL_STEPS } from '@/app/criar/_hooks/useWizard'
import type { WizardData } from '@/app/criar/_hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void | Promise<void>
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const PLANOS = [
  {
    tipo: 1 as const,
    nome: PLANO_NOMES[1],
    preco: PLANO_PRECOS[1],
    badge: null,
    fotos: PLANO_LIMITE_FOTOS[1],
    musicas: PLANO_LIMITE_PLAYLIST[1],
    validade: PLANO_VALIDADE[1],
    features: [
      'Carta personalizada com ajuda do Ori',
      `Galeria de fotos (até ${PLANO_LIMITE_FOTOS[1]})`,
      'Playlist do casal',
      'Contador de tempo juntos',
      'QR Code para entrega física',
    ],
  },
  {
    tipo: 2 as const,
    nome: PLANO_NOMES[2],
    preco: PLANO_PRECOS[2],
    badge: 'Mais escolhido',
    fotos: PLANO_LIMITE_FOTOS[2],
    musicas: PLANO_LIMITE_PLAYLIST[2],
    validade: PLANO_VALIDADE[2],
    features: [
      'Tudo do Essencial +',
      'Universo temático personalizado (12 temas)',
      'Flip Cards com memórias e declarações',
      'Linha do tempo do relacionamento',
      'Curiosidades da data especial',
      'Medidor de compatibilidade',
      `Galeria (até ${PLANO_LIMITE_FOTOS[2]} fotos)`,
    ],
  },
  {
    tipo: 3 as const,
    nome: PLANO_NOMES[3],
    preco: PLANO_PRECOS[3],
    badge: null,
    fotos: PLANO_LIMITE_FOTOS[3],
    musicas: PLANO_LIMITE_PLAYLIST[3],
    validade: PLANO_VALIDADE[3],
    features: [
      'Tudo do Universo +',
      'Proposta Sim/Não interativa',
      'Mapa das Estrelas',
      `Galeria (até ${PLANO_LIMITE_FOTOS[3]} fotos)`,
      'Aviso de aniversário do destinatário',
    ],
  },
] as const

export default function StepPlano({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const oriMsg = useOriReacoes('checkout', data.momento_tipo)
  const planoAtual = data.plano_tipo

  const base = PLANO_PRECOS[planoAtual] ?? PLANO_PRECOS[2]
  const extras: { label: string; valor: number }[] = []

  if (planoAtual === 1) {
    if (data.addon_jornada) extras.push({ label: 'Jornada Jogável', valor: ADDON_PRECOS.jornada })
    if (data.addon_ceu_estelar) extras.push({ label: 'Céu Estelar', valor: ADDON_PRECOS.ceu_estelar })
    if (data.addon_momento_final) extras.push({ label: 'Momento Final', valor: ADDON_PRECOS.momento_final })
  }
  if (planoAtual === 2) {
    if (data.addon_momento_final) extras.push({ label: 'Momento Final', valor: ADDON_PRECOS.momento_final })
  }

  const totalExtras = extras.reduce((s, e) => s + e.valor, 0)
  const total = base + totalExtras

  return (
    <WizardShell
      step={6}
      totalSteps={TOTAL_STEPS}
      oriMessage={oriMsg}
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      saving={saving}
      nextLabel="Continuar para pagamento →"
    >
      <div className="space-y-6">
        <h2
          className="font-display font-bold text-center"
          style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
        >
          Escolha o plano certo para o momento de vocês.
        </h2>

        {/* Cards dos planos */}
        <div className="grid md:grid-cols-3 gap-4 items-start">
          {PLANOS.map((p) => {
            const selected = planoAtual === p.tipo
            return (
              <button
                key={p.tipo}
                onClick={() => update({ plano_tipo: p.tipo })}
                className="text-left rounded-2xl border-2 p-5 transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  borderColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-border)',
                  backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-card)',
                  boxShadow: selected
                    ? '0 4px 24px rgba(201,122,142,0.20)'
                    : '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                {/* Badge */}
                {p.badge && (
                  <span
                    className="inline-block text-xs px-2.5 py-1 rounded-full font-medium mb-3"
                    style={{
                      backgroundColor: selected ? 'var(--wiz-rose)' : 'var(--wiz-rose-light)',
                      color: selected ? '#FFFFFF' : 'var(--wiz-rose-dark)',
                    }}
                  >
                    ✦ {p.badge}
                  </span>
                )}

                {/* Título */}
                <p
                  className="font-semibold text-sm uppercase tracking-wider mb-1"
                  style={{ color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}
                >
                  {p.nome}
                </p>

                {/* Preço */}
                <div className="mb-3">
                  <span
                    className="text-4xl font-bold"
                    style={{ color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}
                  >
                    {p.preco}
                  </span>
                  <span className="text-sm ml-1" style={{ color: 'var(--wiz-muted)' }}>R$</span>
                </div>

                {/* Divider */}
                <div className="h-px mb-3" style={{ backgroundColor: 'var(--wiz-border)' }} />

                {/* Features */}
                <ul className="space-y-2">
                  {p.features.map((f, i) => (
                    <li key={i} className="text-xs flex items-start gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      <span style={{ color: 'var(--wiz-rose)' }}>✦</span>
                      <span>{f}</span>
                    </li>
                  ))}
                  <li className="text-xs flex items-start gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                    <span style={{ color: 'var(--wiz-rose)' }}>✦</span>
                    <span>Link ativo por {p.validade}</span>
                  </li>
                </ul>

                {/* CTA do card */}
                <div className="mt-4">
                  {selected ? (
                    <span
                      className="w-full block text-center rounded-full py-2.5 text-sm font-semibold"
                      style={{ backgroundColor: 'var(--wiz-rose)', color: '#FFFFFF' }}
                    >
                      Quero esse →
                    </span>
                  ) : (
                    <span
                      className="w-full block text-center rounded-full py-2.5 text-sm font-medium border"
                      style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}
                    >
                      Criar agora
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Resumo do subtotal */}
        <div
          className="rounded-xl p-4 space-y-2"
          style={{ backgroundColor: 'var(--wiz-input-bg)', border: '1px solid var(--wiz-border)' }}
        >
          <div className="flex justify-between items-center">
            <span className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
              {PLANO_NOMES[planoAtual] ?? 'Plano'}
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
              R$ {base}
            </span>
          </div>

          {extras.map((e) => (
            <div key={e.label} className="flex justify-between items-center">
              <span className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                + {e.label}
              </span>
              <span className="text-sm font-medium" style={{ color: 'var(--wiz-rose-dark)' }}>
                +R$ {e.valor}
              </span>
            </div>
          ))}

          <div className="h-px" style={{ backgroundColor: 'var(--wiz-border)' }} />

          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold" style={{ color: 'var(--wiz-text)' }}>
              Total
            </span>
            <span className="text-lg font-bold" style={{ color: 'var(--wiz-rose-dark)' }}>
              R$ {total}
            </span>
          </div>
        </div>
      </div>
    </WizardShell>
  )
}
