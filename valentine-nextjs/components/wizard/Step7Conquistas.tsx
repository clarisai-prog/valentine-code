'use client'

import WizardShell from './WizardShell'
import type { WizardData, MarcoLinha } from '@/hooks/useWizard'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const CONQUISTAS_SUGERIDAS = [
  'Primeira viagem juntos',
  'Primeiro "eu te amo"',
  'Nosso lugar favorito',
  'Primeiro presente',
  'Primeiro Natal juntos',
  'Mudamos juntos',
]

export default function Step7Conquistas({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const m = data.modulos_ativos

  function toggleConquistas() {
    update({ modulos_ativos: { ...m, conquistas: !m.conquistas } })
  }

  function toggleLinha() {
    update({ modulos_ativos: { ...m, linha_do_tempo: !m.linha_do_tempo } })
  }

  function addConquista(titulo?: string) {
    update({ conquistas_personalizadas: [...data.conquistas_personalizadas, { titulo_conquista: titulo ?? '' }] })
  }

  function updateConquista(i: number, val: string) {
    const arr = data.conquistas_personalizadas.map((c, idx) =>
      idx === i ? { titulo_conquista: val } : c
    )
    update({ conquistas_personalizadas: arr })
  }

  function removeConquista(i: number) {
    update({ conquistas_personalizadas: data.conquistas_personalizadas.filter((_, idx) => idx !== i) })
  }

  function addMarco() {
    update({ linha_tempo: [...data.linha_tempo, { data_marco: '', titulo_evento: '' }] })
  }

  function updateMarco(i: number, patch: Partial<MarcoLinha>) {
    const arr = data.linha_tempo.map((m, idx) => idx === i ? { ...m, ...patch } : m)
    update({ linha_tempo: arr })
  }

  function removeMarco(i: number) {
    update({ linha_tempo: data.linha_tempo.filter((_, idx) => idx !== i) })
  }

  function ToggleCard({
    title, desc, active, onToggle,
  }: { title: string; desc: string; active: boolean; onToggle: () => void }) {
    return (
      <div
        className="flex items-center justify-between p-4 rounded-xl border mb-4"
        style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-input-bg)' }}
      >
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--wiz-text)' }}>{title}</p>
          <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>{desc}</p>
        </div>
        <button
          onClick={onToggle}
          className="w-11 h-6 rounded-full relative transition-all duration-200"
          style={{ backgroundColor: active ? 'var(--wiz-rose)' : 'var(--wiz-border)' }}
        >
          <span
            className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-200"
            style={{ left: active ? 22 : 2 }}
          />
        </button>
      </div>
    )
  }

  return (
    <WizardShell
      step={7}
      totalSteps={8}
      oriMessage="Conquistas e marcos são os capítulos mais bonitos da história de vocês. Adicione os momentos que não podem ficar de fora!"
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      saving={saving}
      nextLabel="Próximo →"
    >
      <div className="mb-7">
        <h1
          className="font-display font-bold mb-1.5"
          style={{ fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
        >
          Conquistas &{' '}
          <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
            memórias
          </span>
        </h1>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          Registre as conquistas e a linha do tempo de vocês.
        </p>
      </div>

      {/* Conquistas */}
      <ToggleCard
        title="🏆 Conquistas"
        desc="Badges com os momentos especiais de vocês"
        active={m.conquistas}
        onToggle={toggleConquistas}
      />

      {m.conquistas && (
        <div className="mb-6 space-y-3">
          {/* Sugestões */}
          <p className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>
            Sugestões (clique para adicionar)
          </p>
          <div className="flex flex-wrap gap-2 mb-3">
            {CONQUISTAS_SUGERIDAS.map((s) => (
              <button
                key={s}
                onClick={() => addConquista(s)}
                className="px-3 py-1.5 rounded-full text-xs border transition-all duration-200 hover:opacity-80"
                style={{
                  borderColor: 'var(--wiz-rose-light)',
                  color: 'var(--wiz-rose)',
                  backgroundColor: 'var(--wiz-input-bg)',
                }}
              >
                + {s}
              </button>
            ))}
          </div>

          {data.conquistas_personalizadas.map((c, i) => (
            <div key={i} className="flex gap-2">
              <input
                placeholder="Nome da conquista"
                value={c.titulo_conquista}
                onChange={(e) => updateConquista(i, e.target.value)}
                maxLength={100}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm border outline-none"
                style={{
                  backgroundColor: 'var(--wiz-input-bg)',
                  borderColor: 'var(--wiz-border)',
                  color: 'var(--wiz-text)',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              />
              <button
                onClick={() => removeConquista(i)}
                className="w-10 rounded-xl text-sm transition hover:opacity-70"
                style={{ color: 'var(--wiz-rose)', backgroundColor: 'var(--wiz-rose-light)' }}
              >
                ×
              </button>
            </div>
          ))}

          <button
            onClick={() => addConquista()}
            className="w-full py-2.5 rounded-xl border text-sm transition-all duration-200 hover:opacity-80"
            style={{ borderColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose)', borderStyle: 'dashed' }}
          >
            + Adicionar conquista
          </button>
        </div>
      )}

      {/* Linha do tempo */}
      <ToggleCard
        title="📅 Linha do tempo"
        desc="Os marcos mais importantes da história de vocês"
        active={m.linha_do_tempo}
        onToggle={toggleLinha}
      />

      {m.linha_do_tempo && (
        <div className="space-y-3">
          {data.linha_tempo.map((marco, i) => (
            <div
              key={i}
              className="p-3 rounded-xl border space-y-2"
              style={{ borderColor: 'var(--wiz-border)', backgroundColor: 'var(--wiz-input-bg)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium" style={{ color: 'var(--wiz-muted)' }}>Marco {i + 1}</span>
                <button
                  onClick={() => removeMarco(i)}
                  className="text-xs hover:opacity-70"
                  style={{ color: 'var(--wiz-rose)' }}
                >
                  remover
                </button>
              </div>
              <input
                type="date"
                value={marco.data_marco}
                onChange={(e) => updateMarco(i, { data_marco: e.target.value })}
                className="w-full rounded-lg px-3 py-2 text-sm border outline-none"
                style={{
                  borderColor: 'var(--wiz-border)',
                  backgroundColor: 'var(--wiz-card)',
                  color: 'var(--wiz-text)',
                  colorScheme: 'light',
                }}
              />
              <input
                placeholder="O que aconteceu nessa data?"
                value={marco.titulo_evento}
                onChange={(e) => updateMarco(i, { titulo_evento: e.target.value })}
                maxLength={100}
                className="w-full rounded-lg px-3 py-2 text-sm border outline-none"
                style={{
                  borderColor: 'var(--wiz-border)',
                  backgroundColor: 'var(--wiz-card)',
                  color: 'var(--wiz-text)',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
              />
            </div>
          ))}

          <button
            onClick={addMarco}
            className="w-full py-2.5 rounded-xl border text-sm transition-all duration-200 hover:opacity-80"
            style={{ borderColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose)', borderStyle: 'dashed' }}
          >
            + Adicionar marco
          </button>
        </div>
      )}
    </WizardShell>
  )
}
