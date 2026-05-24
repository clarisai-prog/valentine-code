'use client'

import WizardShell from '@/components/wizard/WizardShell'
import { PLANO_PRECOS, PLANO_NOMES, PLANO_LIMITE_FOTOS, PLANO_LIMITE_PLAYLIST, PLANO_PERMANENTE, PLANO_INCLUI_ADDONS, ADDON_PRECOS } from '@/lib/presenteConfig'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { TOTAL_STEPS } from '@/hooks/useWizard'
import type { WizardData } from '@/hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const PLANOS = [
  {
    tipo: 1 as const,
    nome: 'Experiência Ori',
    preco: PLANO_PRECOS[1],
    desc: 'Uma experiência emocional interativa criada para transformar histórias em memórias inesquecíveis.',
    badge: null,
    fotos: PLANO_LIMITE_FOTOS[1],
    musicas: PLANO_LIMITE_PLAYLIST[1],
    validade: '1 ano',
  },
  {
    tipo: 2 as const,
    nome: 'Experiência Ori+',
    preco: PLANO_PRECOS[2],
    desc: 'A experiência completa, com momentos interativos e expansões emocionais.',
    badge: 'Mais escolhido',
    fotos: PLANO_LIMITE_FOTOS[2],
    musicas: PLANO_LIMITE_PLAYLIST[2],
    validade: 'Permanente',
  },
] as const

export default function StepPlano({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const oriMsg = useOriReacoes('checkout', data.momento_tipo)
  const planoAtual = data.plano_tipo

  // Cálculo de subtotal
  const base = PLANO_PRECOS[planoAtual] ?? PLANO_PRECOS[2]
  const extras: { label: string; valor: number }[] = []

  if (planoAtual === 1) {
    if (data.addon_jornada) extras.push({ label: 'Jornada Jogável', valor: ADDON_PRECOS.jornada })
    if (data.addon_ceu_estelar) extras.push({ label: 'Céu Estelar', valor: ADDON_PRECOS.ceu_estelar })
    if (data.addon_momento_final) extras.push({ label: 'Momento Final', valor: ADDON_PRECOS.momento_final })
  }
  if (planoAtual === 2) {
    // Jornada e Céu já inclusos — só momento_final é extra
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
          className="font-display font-bold"
          style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
        >
          Escolha a{' '}
          <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
            experiência
          </span>
        </h2>

        {/* Cards dos planos */}
        <div className="grid md:grid-cols-2 gap-4">
          {PLANOS.map((p) => {
            const selected = planoAtual === p.tipo
            const inclusos = PLANO_INCLUI_ADDONS[p.tipo] ?? []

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
                <div className="flex items-start justify-between mb-2">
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

                <p className="text-xs mb-3 leading-relaxed" style={{ color: 'var(--wiz-muted)' }}>
                  {p.desc}
                </p>

                <div className="space-y-1 mb-4">
                  <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                    <span style={{ color: 'var(--wiz-rose)' }}>✓</span> Toda experiência base completa
                  </p>
                  <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                    <span style={{ color: 'var(--wiz-rose)' }}>✓</span> {p.fotos} fotos · {p.musicas} músicas
                  </p>
                  <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                    <span style={{ color: 'var(--wiz-rose)' }}>✓</span> Validade: {p.validade}
                  </p>
                  {inclusos.includes('jornada') && (
                    <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      <span style={{ color: 'var(--wiz-rose)' }}>✓</span> Jornada Jogável incluída
                    </p>
                  )}
                  {inclusos.includes('ceu_estelar') && (
                    <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--wiz-muted)' }}>
                      <span style={{ color: 'var(--wiz-rose)' }}>✓</span> Céu Estelar incluído
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <span
                    className="text-2xl font-bold"
                    style={{ color: selected ? 'var(--wiz-rose-dark)' : 'var(--wiz-text)' }}
                  >
                    R$ {p.preco}
                  </span>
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
          <div className="flex justify-between items-center"
          >
            <span className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
              {PLANO_NOMES[planoAtual] ?? 'Plano'}
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>
              R$ {base}
            </span>
          </div>

          {extras.map((e) => (
            <div key={e.label} className="flex justify-between items-center"
            >
              <span className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
                + {e.label}
              </span>
              <span className="text-sm font-medium" style={{ color: 'var(--wiz-rose-dark)' }}>
                +R$ {e.valor}
              </span>
            </div>
          ))}

          <div className="h-px" style={{ backgroundColor: 'var(--wiz-border)' }} />

          <div className="flex justify-between items-center"
          >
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
