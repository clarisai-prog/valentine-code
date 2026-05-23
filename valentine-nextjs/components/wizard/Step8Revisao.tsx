'use client'

import { useState } from 'react'
import WizardShell from './WizardShell'
import type { WizardData } from '@/hooks/useWizard'
import { UNIVERSOS } from '@/lib/universos'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  presenteId: string | null
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  goTo: (step: number) => void
  saving?: boolean
  loading?: boolean
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit?: () => void }) {
  return (
    <div
      className="flex items-center justify-between py-3 border-b"
      style={{ borderColor: 'var(--wiz-border)', borderStyle: 'dashed' }}
    >
      <span className="text-xs uppercase tracking-wide" style={{ color: 'var(--wiz-muted)', letterSpacing: '0.06em' }}>
        {label}
      </span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium" style={{ color: 'var(--wiz-rose)' }}>
          {value || '—'}
        </span>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-xs hover:opacity-70 transition"
            style={{ color: 'var(--wiz-muted)' }}
          >
            editar
          </button>
        )}
      </div>
    </div>
  )
}

function ToggleRow({ label, active, onToggle }: { label: string; active: boolean; onToggle: () => void }) {
  return (
    <div
      className="flex items-center justify-between py-3 border-b"
      style={{ borderColor: 'var(--wiz-border)', borderStyle: 'dashed' }}
    >
      <span className="text-sm" style={{ color: 'var(--wiz-text)' }}>{label}</span>
      <button
        onClick={onToggle}
        className="w-10 h-5 rounded-full relative transition-all duration-200"
        style={{ backgroundColor: active ? 'var(--wiz-rose)' : 'var(--wiz-border)' }}
      >
        <span
          className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-200"
          style={{ left: active ? 22 : 2 }}
        />
      </button>
    </div>
  )
}

export default function Step8Revisao({
  data, update, presenteId, onNext, onBack, onSaveDraft, goTo, saving, loading,
}: Props) {
  const m = data.modulos_ativos
  const universo = data.config_universo.universo_principal
    ? UNIVERSOS[data.config_universo.universo_principal]
    : null
  const [loadingSugestao, setLoadingSugestao] = useState(false)

  function toggleModulo(key: keyof typeof m) {
    const val = m[key]
    const atual = typeof val === 'boolean' ? val : (val as { ativa: boolean }).ativa
    if (key === 'carta_final') {
      update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, ativa: !atual } } })
    } else if (key === 'pergunta_personalizada') {
      update({ modulos_ativos: { ...m, pergunta_personalizada: { ...m.pergunta_personalizada, ativa: !atual } } })
    } else {
      update({ modulos_ativos: { ...m, [key]: !atual } })
    }
  }

  async function sugestaoCartaFinal() {
    if (!presenteId) return
    setLoadingSugestao(true)
    try {
      const res = await fetch('/api/wizard/sugestao-carta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presente_id: presenteId, tipo: 'final' }),
      })
      const json = await res.json()
      if (res.ok && json.sugestao) {
        update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, texto: json.sugestao } } })
      }
    } finally {
      setLoadingSugestao(false)
    }
  }

  return (
    <WizardShell
      step={8}
      totalSteps={8}
      oriMessage="É esse o momento! Confira tudo com carinho antes de criar o universo de vocês. Você pode voltar e editar qualquer coisa."
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      nextLabel="Criar meu presente →"
      saving={saving}
      loading={loading}
    >
      <div className="mb-7">
        <h1
          className="font-display font-bold mb-1.5"
          style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
        >
          Confira o seu{' '}
          <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
            presente
          </span>
        </h1>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          Tudo pronto para criar? Revise os detalhes abaixo.
        </p>
      </div>

      {/* Resumo */}
      <section className="mb-6">
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2"
          style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}
        >
          Sobre vocês
        </p>
        <ReviewRow label="De" value={data.nome_criador} onEdit={() => goTo(1)} />
        <ReviewRow label="Para" value={data.nome_destinatario} onEdit={() => goTo(2)} />
        <ReviewRow
          label="Relação"
          value={data.metadados_casal.tipo_relacao ?? ''}
          onEdit={() => goTo(2)}
        />
        <ReviewRow
          label="Data especial"
          value={data.marco_zero_data
            ? new Date(data.marco_zero_data + 'T00:00:00').toLocaleDateString('pt-BR')
            : ''}
          onEdit={() => goTo(2)}
        />
        {universo && (
          <ReviewRow
            label="Universo"
            value={`${universo.emoji} ${universo.nome}`}
            onEdit={() => goTo(4)}
          />
        )}
        <ReviewRow
          label="Fotos"
          value={`${data.fotos_ids.length} foto(s)`}
          onEdit={() => goTo(3)}
        />
        <ReviewRow
          label="Carta"
          value={data.carta_texto ? '✅ Escrita' : '—'}
          onEdit={() => goTo(5)}
        />
      </section>

      {/* Módulos ativos */}
      <section className="mb-6">
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2"
          style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}
        >
          Módulos da experiência
        </p>
        <p className="text-xs mb-3" style={{ color: 'var(--wiz-muted)' }}>
          O plano ideal é sugerido no checkout com base nos módulos ativos.
        </p>

        <ToggleRow label="Galeria de fotos" active={m.galeria} onToggle={() => toggleModulo('galeria')} />
        <ToggleRow label="Playlist" active={m.playlist} onToggle={() => toggleModulo('playlist')} />
        <ToggleRow label="Carta final" active={m.carta_final.ativa} onToggle={() => toggleModulo('carta_final')} />
        <ToggleRow label="Fragmentos (flip cards)" active={m.flip_cards} onToggle={() => toggleModulo('flip_cards')} />
        <ToggleRow label="Curiosidades da data" active={m.curiosidades_data} onToggle={() => toggleModulo('curiosidades_data')} />
        <ToggleRow label="Medidor de compatibilidade" active={m.modo_destino} onToggle={() => toggleModulo('modo_destino')} />
        <ToggleRow label="Mapa estelar" active={m.mapa_estrelas} onToggle={() => toggleModulo('mapa_estrelas')} />
        <ToggleRow
          label="Conquistas"
          active={m.conquistas}
          onToggle={() => toggleModulo('conquistas')}
        />
        <ToggleRow
          label="Linha do tempo"
          active={m.linha_do_tempo}
          onToggle={() => toggleModulo('linha_do_tempo')}
        />
      </section>

      {/* Carta final (se ativa) */}
      {m.carta_final.ativa && (
        <section className="mb-4">
          <p
            className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}
          >
            Carta final
          </p>
          <button
            onClick={sugestaoCartaFinal}
            disabled={loadingSugestao}
            className="w-full py-2 rounded-xl text-sm mb-2 transition hover:opacity-80"
            style={{
              backgroundColor: 'var(--wiz-ori-bg)',
              color: 'var(--wiz-rose-dark)',
            }}
          >
            {loadingSugestao ? '✦ Gerando…' : '✦ Sugestão do Ori'}
          </button>
          <textarea
            rows={4}
            maxLength={5000}
            placeholder="Texto de encerramento da experiência…"
            value={m.carta_final.texto}
            onChange={(e) => update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, texto: e.target.value } } })}
            className="w-full rounded-xl px-4 py-3 text-sm border outline-none resize-none transition-all duration-200"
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
            maxLength={100}
            placeholder="Assinatura (opcional)"
            value={m.carta_final.assinatura}
            onChange={(e) => update({ modulos_ativos: { ...m, carta_final: { ...m.carta_final, assinatura: e.target.value } } })}
            className="w-full mt-2 rounded-xl px-4 py-3 text-sm border outline-none transition-all duration-200"
            style={{
              backgroundColor: 'var(--wiz-input-bg)',
              borderColor: 'var(--wiz-border)',
              color: 'var(--wiz-text)',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
          />
        </section>
      )}
    </WizardShell>
  )
}
