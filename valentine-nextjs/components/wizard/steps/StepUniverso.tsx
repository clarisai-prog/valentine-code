'use client'

import WizardShell from '@/components/wizard/WizardShell'
import UniverseCard from '@/components/wizard/UniverseCard'
import { useOriReacoes } from '@/hooks/useOriReacoes'
import { TOTAL_STEPS, type WizardData, type UniversoId } from '@/hooks/useWizard'
import { UNIVERSOS, UNIVERSO_IDS } from '@/lib/universos'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const UNIVERSO_DESCRICAO: Record<UniversoId, string> = {
  viagem:   'Para quem ama explorar o mundo',
  historias:'Para os cinéfilos e leitores',
  gamer:    'Para quem vive no game',
  musica:   'Para quem tem uma trilha sonora',
  evolucao: 'Para os parceiros de evolução',
  futebol:  'Para a torcida que torce junta',
  pet:      'Para quem tem um amor de 4 patas',
  astros:   'Para quem crê nas estrelas',
  anime:    'Para os protagonistas do amor',
  motores:  'Para a dupla que acelera junto',
  agro:     'Para quem tem amor com raízes',
  fe:       'Para o amor guiado pela fé',
}

const UNIVERSO_BG: Record<UniversoId, string> = {
  viagem:   '#DFF0FB',
  historias:'#FDECD5',
  gamer:    '#EAE4FC',
  musica:   '#FDE4F2',
  evolucao: '#FFF0E0',
  futebol:  '#E2F8EC',
  pet:      '#FEF0E2',
  astros:   '#E8E6FC',
  anime:    '#FDE2F4',
  motores:  '#F0F0F0',
  agro:     '#F5ECD8',
  fe:       '#E8EEF8',
}

const PERSONALIDADES = [
  'Romântico(a)', 'Engraçado(a)', 'Protetor(a)', 'Aventureiro(a)',
  'Calmo(a)', 'Intenso(a)', 'Carinhoso(a)', 'Parceiro(a)',
]

const HOBBIES_PRINCIPAIS = [
  { id: 'futebol',  label: '⚽ Futebol',     drill: 'time_futebol',    drillLabel: 'Qual time?' },
  { id: 'pet',      label: '🐾 Pet',          drill: 'nome_pet',        drillLabel: 'Nome do pet?' },
  { id: 'gamer',    label: '🎮 Games',        drill: 'jogo_favorito',   drillLabel: 'Jogo favorito?' },
  { id: 'anime',    label: '🎌 Anime',        drill: 'anime_favorito',  drillLabel: 'Anime favorito?' },
  { id: 'motores',  label: '🏎 Motores',      drill: 'veiculo',         drillLabel: 'Veículo dos sonhos?' },
  { id: 'historias',label: '📚 Livros',       drill: 'titulo_livro',    drillLabel: 'Livro favorito?' },
  { id: 'evolucao', label: '💪 Evolução',     drill: null,              drillLabel: null },
  { id: 'viagem',   label: '✈️ Viagem',       drill: 'lugar_viagem',    drillLabel: 'Lugar dos sonhos?' },
  { id: 'musica',   label: '🎵 Música',       drill: 'artista_musical', drillLabel: 'Artista favorito?' },
  { id: 'fe',       label: '🙏 Fé',           drill: null,              drillLabel: null },
  { id: 'astros',   label: '⭐ Astros',       drill: null,              drillLabel: null },
  { id: 'agro',     label: '🌾 Campo/Agro',   drill: null,              drillLabel: null },
]

const ESTILOS_AMBIENTE = [
  { id: 'praia',    emoji: '🏖', label: 'Praia' },
  { id: 'montanha', emoji: '🏔', label: 'Montanha' },
  { id: 'cidade',   emoji: '🌆', label: 'Cidade' },
  { id: 'campo',    emoji: '🌿', label: 'Campo' },
  { id: 'casa',     emoji: '🏠', label: 'Em casa' },
  { id: 'viajando', emoji: '✈️', label: 'Viajando' },
]

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="text-xs font-semibold uppercase tracking-wider mb-3"
      style={{ color: 'var(--wiz-muted)', letterSpacing: '0.08em' }}
    >
      {children}
    </p>
  )
}

function Chip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-3.5 py-2.5 rounded-full text-sm border transition-all duration-150 min-h-[44px]"
      style={{
        backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
        borderColor:     selected ? 'var(--wiz-rose)'       : 'var(--wiz-border)',
        color:           selected ? 'var(--wiz-rose-dark)'  : 'var(--wiz-muted)',
        fontWeight:      selected ? 600 : 400,
      }}
    >
      {label}
    </button>
  )
}

function MoodChip({ emoji, label, selected, onClick }: { emoji: string; label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm transition-all duration-150 min-h-[44px]"
      style={{
        backgroundColor: selected ? 'var(--wiz-rose-light)' : 'var(--wiz-input-bg)',
        borderColor:     selected ? 'var(--wiz-rose)'       : 'var(--wiz-border)',
        color:           selected ? 'var(--wiz-rose-dark)'  : 'var(--wiz-muted)',
        fontWeight:      selected ? 600 : 400,
      }}
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </button>
  )
}

export default function StepUniverso({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const oriMessage = useOriReacoes('universo', data.momento_tipo)

  const valid = data.config_universo.universo_principal !== ''
  const principal = data.config_universo.universo_principal

  const m = data.metadados_casal ?? { personalidades: [], hobbies: [] }

  function togglePersonalidade(p: string) {
    const list = m.personalidades ?? []
    update({ metadados_casal: { ...m, personalidades: list.includes(p) ? list.filter((x) => x !== p) : [...list, p] } })
  }

  function toggleHobby(id: string) {
    const list = m.hobbies ?? []
    update({ metadados_casal: { ...m, hobbies: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] } })
  }

  function setMeta(key: string, val: string) {
    update({ metadados_casal: { ...m, [key]: val } })
  }

  function selectUniverso(id: UniversoId) {
    update({ config_universo: { ...data.config_universo, universo_principal: id } })
  }

  function toggleSecundario(id: UniversoId) {
    if (id === principal) return
    const list = data.config_universo.universos_secundarios ?? []
    const next = list.includes(id)
      ? list.filter((x) => x !== id)
      : list.length < 3 ? [...list, id] : list
    update({ config_universo: { ...data.config_universo, universos_secundarios: next } })
  }

  const estiloAtual = m.estilo_ambiente ?? ''

  return (
    <WizardShell
      step={3}
      totalSteps={TOTAL_STEPS}
      oriMessage={oriMessage}
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      nextDisabled={!valid}
      saving={saving}
      nextLabel="Continuar →"
    >
      <div className="mb-8">
        <h2
          className="font-bold mb-1.5"
          style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)', color: 'var(--wiz-text)', lineHeight: 1.2 }}
        >
          Agora vamos transformar essa história em um{' '}
          <span style={{ fontFamily: 'Dancing Script, cursive', color: 'var(--wiz-rose)', fontSize: '1.1em' }}>
            universo
          </span>
        </h2>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          O universo que você escolher vai colorir cada canto da experiência.
        </p>
      </div>

      <div className="space-y-8">
        {/* Universo principal */}
        <section>
          <SectionLabel>
            Universo principal{' '}
            <span style={{ color: 'var(--wiz-rose)', fontWeight: 700 }}>*</span>
          </SectionLabel>

          {principal && (
            <div
              className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl text-sm"
              style={{ backgroundColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)' }}
            >
              <span>{UNIVERSOS[principal].emoji}</span>
              <span className="font-semibold">{UNIVERSOS[principal].nome}</span>
              <span className="ml-auto">✓ selecionado</span>
            </div>
          )}

          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}
          >
            {(UNIVERSO_IDS as UniversoId[]).map((id) => (
              <UniverseCard
                key={id}
                emoji={UNIVERSOS[id].emoji}
                nome={UNIVERSOS[id].nome}
                descricao={UNIVERSO_DESCRICAO[id]}
                bgColor={UNIVERSO_BG[id]}
                selected={principal === id}
                onSelect={() => selectUniverso(id)}
              />
            ))}
          </div>
        </section>

        {/* Universos secundários */}
        {principal && (
          <section>
            <SectionLabel>
              Influências secundárias{' '}
              <span style={{ color: 'var(--wiz-muted)', fontWeight: 400, fontSize: 11 }}>(até 3, opcionais)</span>
            </SectionLabel>
            <div
              className="grid gap-2"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}
            >
              {(UNIVERSO_IDS as UniversoId[])
                .filter((id) => id !== principal)
                .map((id) => (
                  <UniverseCard
                    key={id}
                    emoji={UNIVERSOS[id].emoji}
                    nome={UNIVERSOS[id].nome}
                    descricao=""
                    bgColor={UNIVERSO_BG[id]}
                    selected={data.config_universo.universos_secundarios.includes(id)}
                    isSecundario
                    onSelect={() => toggleSecundario(id)}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Personalidades */}
        <section>
          <SectionLabel>Como vocês são juntos?</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {PERSONALIDADES.map((p) => (
              <Chip
                key={p}
                label={p}
                selected={m.personalidades.includes(p)}
                onClick={() => togglePersonalidade(p)}
              />
            ))}
          </div>
        </section>

        {/* Hobbies */}
        <section>
          <SectionLabel>
            Interesses e hobbies{' '}
            <span style={{ color: 'var(--wiz-muted)', fontWeight: 400, fontSize: 11 }}>(todos que combinam)</span>
          </SectionLabel>
          <div className="flex flex-wrap gap-2 mb-3">
            {HOBBIES_PRINCIPAIS.map((h) => (
              <Chip
                key={h.id}
                label={h.label}
                selected={m.hobbies.includes(h.id)}
                onClick={() => toggleHobby(h.id)}
              />
            ))}
          </div>

          {/* Drill-downs */}
          {HOBBIES_PRINCIPAIS
            .filter((h) => h.drill && m.hobbies.includes(h.id))
            .map((h) => (
              <div key={h.id} className="mt-2">
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--wiz-muted)' }}>
                  {h.drillLabel}
                </label>
                <input
                  type="text"
                  placeholder={h.drillLabel!}
                  maxLength={100}
                  value={(m as Record<string, unknown>)[h.drill!] as string ?? ''}
                  onChange={(e) => setMeta(h.drill!, e.target.value)}
                  className="w-full rounded-xl px-4 py-2.5 text-sm border outline-none transition-all duration-200"
                  style={{
                    backgroundColor: 'var(--wiz-input-bg)',
                    borderColor: 'var(--wiz-border)',
                    color: 'var(--wiz-text)',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-rose)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--wiz-border)' }}
                />
              </div>
            ))}
        </section>

        {/* Estilo de ambiente */}
        <section>
          <SectionLabel>Qual o clima preferido de vocês?</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {ESTILOS_AMBIENTE.map((e) => (
              <MoodChip
                key={e.id}
                emoji={e.emoji}
                label={e.label}
                selected={estiloAtual === e.id}
                onClick={() => setMeta('estilo_ambiente', estiloAtual === e.id ? '' : e.id)}
              />
            ))}
          </div>
        </section>
      </div>
    </WizardShell>
  )
}
